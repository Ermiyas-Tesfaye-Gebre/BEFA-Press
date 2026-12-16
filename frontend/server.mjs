import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(import.meta.url), '..');
const DIST_DIR = resolve(__dirname, 'dist');
const INDEX_HTML_PATH = resolve(DIST_DIR, 'index.html');

const PORT = Number(process.env.PORT || 3000);
const SITE_URL = (process.env.VITE_SITE_URL || 'https://befapress.onrender.com').replace(/\/+$/, '');
const RAW_API_BASE = (process.env.VITE_API_BASE_URL || 'https://befapress-api.onrender.com').replace(/\/+$/, '');
const API_BASE = RAW_API_BASE.endsWith('/api/v1') ? RAW_API_BASE : `${RAW_API_BASE}/api/v1`;
const BACKEND_ORIGIN = API_BASE.replace(/\/api\/v1$/, '');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

const templateHtml = existsSync(INDEX_HTML_PATH) ? readFileSync(INDEX_HTML_PATH, 'utf8') : '';
const articleCache = new Map();
const CACHE_TTL_MS = 30_000;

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

const normalizeImageUrl = (raw) => {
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

const extractArticleImage = (coverImage, content) => {
  const direct = normalizeImageUrl(coverImage);
  if (direct) return direct;
  if (content && typeof content === 'string') {
    const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1]) {
      return normalizeImageUrl(match[1]);
    }
  }
  return '';
};

function upsertMetaTag(html, attrName, attrValue, content) {
  const pattern = new RegExp(`<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`, 'i');
  if (!content) {
    return html.replace(pattern, '');
  }
  const tag = `<meta ${attrName}="${attrValue}" content="${escapeHtml(content)}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function injectArticleMeta(baseHtml, { title, description, imageUrl, canonicalUrl, publishedAt, authorName }) {
  const cleanTitle = title?.trim() || 'BEFA Press';
  const cleanDesc = cleanText(description) || cleanTitle;

  let html = baseHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(`${cleanTitle} | BEFA Press`)}</title>`
  );

  html = upsertMetaTag(html, 'name', 'description', cleanDesc);
  html = upsertMetaTag(html, 'name', 'author', authorName || 'BEFA Press');
  html = upsertMetaTag(html, 'property', 'og:type', 'article');
  html = upsertMetaTag(html, 'property', 'og:site_name', 'BEFA Press');
  html = upsertMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = upsertMetaTag(html, 'property', 'og:title', cleanTitle);
  html = upsertMetaTag(html, 'property', 'og:description', cleanDesc);
  html = upsertMetaTag(html, 'property', 'og:image', imageUrl);
  html = upsertMetaTag(html, 'property', 'og:image:secure_url', imageUrl);
  html = upsertMetaTag(html, 'property', 'og:image:alt', imageUrl ? cleanTitle : '');

  html = upsertMetaTag(html, 'name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
  html = upsertMetaTag(html, 'name', 'twitter:url', canonicalUrl);
  html = upsertMetaTag(html, 'name', 'twitter:title', cleanTitle);
  html = upsertMetaTag(html, 'name', 'twitter:description', cleanDesc);
  html = upsertMetaTag(html, 'name', 'twitter:image', imageUrl);

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  if (/<link\s+[^>]*rel=["']canonical["'][^>]*>/i.test(html)) {
    html = html.replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    html = html.replace('</head>', `    ${canonicalTag}\n  </head>`);
  }

  if (publishedAt) {
    html = upsertMetaTag(html, 'property', 'article:published_time', publishedAt);
  }

  return html;
}

async function fetchArticle(section, idOrSlug) {
  const key = `${section}:${idOrSlug}`;
  const cached = articleCache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.data;
  }

  const encoded = encodeURIComponent(idOrSlug);
  const endpoints = section === 'news'
    ? (/^\d+$/.test(idOrSlug) ? [`/news/${encoded}`, `/news/slug/${encoded}`] : [`/news/slug/${encoded}`])
    : (/^\d+$/.test(idOrSlug) ? [`/opinions/${encoded}`, `/opinions/slug/${encoded}`] : [`/opinions/slug/${encoded}`]);

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = await res.json();
        articleCache.set(key, { at: Date.now(), data });
        return data;
      }
    } catch {
      // Fallback to next endpoint or static template
    }
  }
  return null;
}

function sendFile(res, filePath, cacheControl = 'public, max-age=300') {
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const body = readFileSync(filePath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }

  // Dynamic SSR metadata for /news/:idOrSlug and /opinions/:idOrSlug
  const articleMatch = pathname.match(/^\/(news|opinions)\/([^/]+)\/?$/i);
  if (articleMatch && templateHtml) {
    const section = articleMatch[1].toLowerCase();
    const idOrSlug = articleMatch[2];
    const article = await fetchArticle(section, idOrSlug);

    if (article) {
      const slugOrId = article.slug || String(article.id || idOrSlug);
      const canonicalUrl = `${SITE_URL}/${section}/${slugOrId}`;
      const imageUrl = extractArticleImage(article.coverImage, article.content);
      const html = injectArticleMeta(templateHtml, {
        title: article.title,
        description: article.excerpt || article.content,
        imageUrl,
        canonicalUrl,
        publishedAt: article.publishedAt,
        authorName: article.author?.fullName || article.authorName,
      });

      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      });
      res.end(html);
      return;
    }
  }

  // Serve exact static file from dist/ if present
  const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
  const candidate = resolve(DIST_DIR, safePath);
  if (safePath && candidate.startsWith(DIST_DIR) && existsSync(candidate) && statSync(candidate).isFile()) {
    const cacheHeader = safePath.startsWith('assets') ? 'public, max-age=31536000, immutable' : 'public, max-age=300';
    sendFile(res, candidate, cacheHeader);
    return;
  }

  // SPA fallback
  if (existsSync(INDEX_HTML_PATH)) {
    sendFile(res, INDEX_HTML_PATH, 'no-cache');
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`BEFA Press SSR frontend server running on port ${PORT}`);
});
