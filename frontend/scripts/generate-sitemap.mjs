import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(__dirname, '../public/sitemap.xml');

const SITE_URL = (process.env.VITE_SITE_URL || 'https://befapress.onrender.com').replace(/\/+$/, '');
const rawApiBase = (process.env.VITE_API_BASE_URL || 'https://befapress-api.onrender.com/api/v1').replace(/\/+$/, '');
const API_BASE = rawApiBase.endsWith('/api/v1') ? rawApiBase : `${rawApiBase}/api/v1`;

const STATIC_ROUTES = [
  { path: '/', changefreq: 'hourly', priority: '1.0' },
  { path: '/news', changefreq: 'hourly', priority: '0.9' },
  { path: '/opinions', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.5' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  { path: '/cookies', changefreq: 'yearly', priority: '0.3' },
  { path: '/accessibility', changefreq: 'yearly', priority: '0.3' },
];

const FALLBACK_CATEGORIES = [
  'breaking-news',
  'politics',
  'economy',
  'social-affairs',
  'international',
  'technology',
  'health-and-public-welfare',
  'sport',
];

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toIsoDate = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};

async function fetchJsonSafe(endpoint) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function generateSitemap() {
  const entries = new Map();
  const today = new Date().toISOString();

  const upsert = (path, { lastmod = today, changefreq = 'daily', priority = '0.7' } = {}) => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const loc = `${SITE_URL}${cleanPath}`;
    entries.set(loc, { loc, lastmod: toIsoDate(lastmod) || today, changefreq, priority });
  };

  for (const route of STATIC_ROUTES) {
    upsert(route.path, { lastmod: today, changefreq: route.changefreq, priority: route.priority });
  }

  for (const slug of FALLBACK_CATEGORIES) {
    upsert(`/category/${slug}`, { lastmod: today, changefreq: 'daily', priority: '0.8' });
  }

  const [categoriesData, newsData, opinionsData] = await Promise.all([
    fetchJsonSafe('/categories'),
    fetchJsonSafe('/news?page=0&size=200'),
    fetchJsonSafe('/opinions?page=0&size=200'),
  ]);

  if (Array.isArray(categoriesData)) {
    for (const cat of categoriesData) {
      if (cat?.slug) {
        upsert(`/category/${cat.slug}`, {
          lastmod: cat.updatedAt || today,
          changefreq: 'daily',
          priority: '0.8',
        });
      }
    }
  }

  const newsItems = Array.isArray(newsData?.content) ? newsData.content : [];
  for (const item of newsItems) {
    if (item?.slug) {
      upsert(`/news/${item.slug}`, {
        lastmod: item.updatedAt || item.publishedAt || today,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }
  }

  const opinionItems = Array.isArray(opinionsData?.content) ? opinionsData.content : [];
  for (const item of opinionItems) {
    if (item?.slug) {
      upsert(`/opinions/${item.slug}`, {
        lastmod: item.updatedAt || item.publishedAt || today,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }
  }

  const urlNodes = Array.from(entries.values())
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${escapeXml(entry.changefreq)}</changefreq>
    <priority>${escapeXml(entry.priority)}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, xml, 'utf8');
  console.log(`Generated sitemap.xml with ${entries.size} URLs -> ${OUTPUT_PATH}`);
}

generateSitemap();
