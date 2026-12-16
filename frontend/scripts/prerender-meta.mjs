import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(__dirname, '../dist');
const INDEX_HTML_PATH = resolve(DIST_DIR, 'index.html');

const SITE_URL = (process.env.VITE_SITE_URL || 'https://befapress.onrender.com').replace(/\/+$/, '');
const rawApiBase = (process.env.VITE_API_BASE_URL || 'https://befapress-api.onrender.com/api/v1').replace(/\/+$/, '');
const API_BASE = rawApiBase.endsWith('/api/v1') ? rawApiBase : `${rawApiBase}/api/v1`;
const BACKEND_ORIGIN = API_BASE.replace(/\/api\/v1$/, '');
const DEFAULT_IMAGE = `${SITE_URL}/brand/og-brand-card.png`;

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const cleanText = (raw, maxLen = 200) => {
  if (!raw) return '';
  const stripped = String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length <= maxLen) return stripped;
  return `${stripped.slice(0, maxLen - 1).trim()}…`;
};

const resolveImageUrl = (coverImage, content) => {
  const normalize = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('data:') || trimmed.includes('og-brand-card.png')) return '';
    if (trimmed.startsWith('https://')) return trimmed;
    if (trimmed.startsWith('http://') && !trimmed.includes('localhost') && !trimmed.includes('127.0.0.1')) {
      return `https://${trimmed.slice('http://'.length)}`;
    }
    if (trimmed.startsWith('/')) {
      return `${BACKEND_ORIGIN}${trimmed}`;
    }
    return '';
  };

  const direct = normalize(coverImage);
  if (direct) return direct;
  if (content && typeof content === 'string') {
    const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1]) return normalize(match[1]);
  }
  return '';
};

async function fetchJsonSafe(endpoint) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function replaceMetaTag(html, attrName, attrValue, newContent) {
  const pattern = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    'i'
  );
  if (!newContent) {
    return html.replace(pattern, '');
  }
  const escapedContent = escapeHtml(newContent);
  const tag = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function injectArticleMeta(templateHtml, { title, description, content, imageUrl, canonicalUrl, publishedAt, authorName }) {
  const cleanTitle = title?.trim() || 'BEFA Press';
  const cleanDesc = cleanText(description || content) || cleanTitle;
  const safeImage = resolveImageUrl(imageUrl, content);

  let html = templateHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(`${cleanTitle} | BEFA Press`)}</title>`
  );

  html = replaceMetaTag(html, 'name', 'description', cleanDesc);
  html = replaceMetaTag(html, 'name', 'author', authorName || 'BEFA Press');
  html = replaceMetaTag(html, 'property', 'og:type', 'article');
  html = replaceMetaTag(html, 'property', 'og:site_name', 'BEFA Press');
  html = replaceMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = replaceMetaTag(html, 'property', 'og:title', cleanTitle);
  html = replaceMetaTag(html, 'property', 'og:description', cleanDesc);
  html = replaceMetaTag(html, 'property', 'og:image', safeImage);
  html = replaceMetaTag(html, 'property', 'og:image:secure_url', safeImage);
  html = replaceMetaTag(html, 'property', 'og:image:alt', safeImage ? cleanTitle : '');

  html = replaceMetaTag(html, 'name', 'twitter:card', safeImage ? 'summary_large_image' : 'summary');
  html = replaceMetaTag(html, 'name', 'twitter:url', canonicalUrl);
  html = replaceMetaTag(html, 'name', 'twitter:title', cleanTitle);
  html = replaceMetaTag(html, 'name', 'twitter:description', cleanDesc);
  html = replaceMetaTag(html, 'name', 'twitter:image', safeImage);

  // Add canonical link & optional article:published_time
  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  if (/<link\s+[^>]*rel=["']canonical["'][^>]*>/i.test(html)) {
    html = html.replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    html = html.replace('</head>', `    ${canonicalTag}\n  </head>`);
  }

  if (publishedAt) {
    html = replaceMetaTag(html, 'property', 'article:published_time', publishedAt);
  }

  return html;
}

function writeRouteHtml(routeSegments, html) {
  const targetDir = resolve(DIST_DIR, ...routeSegments);
  mkdirSync(targetDir, { recursive: true });
  writeFileSync(resolve(targetDir, 'index.html'), html, 'utf8');
}

async function prerenderArticleMeta() {
  if (!existsSync(INDEX_HTML_PATH)) {
    console.warn(`Skipping prerender-meta: ${INDEX_HTML_PATH} not found.`);
    return;
  }

  const templateHtml = readFileSync(INDEX_HTML_PATH, 'utf8');
  const [newsData, opinionsData] = await Promise.all([
    fetchJsonSafe('/news?page=0&size=200'),
    fetchJsonSafe('/opinions?page=0&size=200'),
  ]);

  let count = 0;
  const newsItems = Array.isArray(newsData?.content) ? newsData.content : [];
  for (const item of newsItems) {
    const slug = item?.slug || String(item?.id || '');
    if (!slug) continue;
    const canonicalUrl = `${SITE_URL}/news/${slug}`;
    const html = injectArticleMeta(templateHtml, {
      title: item.title,
      description: item.excerpt,
      content: item.content,
      imageUrl: item.coverImage,
      canonicalUrl,
      publishedAt: item.publishedAt,
      authorName: item.authorName || item.author?.fullName,
    });
    writeRouteHtml(['news', slug], html);
    count += 1;
    if (item.id && String(item.id) !== slug) {
      writeRouteHtml(['news', String(item.id)], html);
    }
  }

  const opinionItems = Array.isArray(opinionsData?.content) ? opinionsData.content : [];
  for (const item of opinionItems) {
    const slug = item?.slug || String(item?.id || '');
    if (!slug) continue;
    const canonicalUrl = `${SITE_URL}/opinions/${slug}`;
    const html = injectArticleMeta(templateHtml, {
      title: item.title,
      description: item.excerpt,
      content: item.content,
      imageUrl: item.coverImage,
      canonicalUrl,
      publishedAt: item.publishedAt,
      authorName: item.author?.fullName || item.authorName,
    });
    writeRouteHtml(['opinions', slug], html);
    count += 1;
    if (item.id && String(item.id) !== slug) {
      writeRouteHtml(['opinions', String(item.id)], html);
    }
  }

  console.log(`Pre-rendered Open Graph / Twitter meta pages for ${count} articles into ${DIST_DIR}`);
}

prerenderArticleMeta();
