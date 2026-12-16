const SITE_NAME = 'BEFA Press';
const DEFAULT_TITLE = 'BEFA Press - Breaking Ethiopian Facts & Articles';
const DEFAULT_DESCRIPTION =
  'BEFA Press - Breaking Ethiopian Facts & Articles. Your trusted source for Ethiopian news, politics, economy, and intellectual opinions.';

const getSiteOrigin = () =>
  typeof window !== 'undefined' ? window.location.origin : 'https://befapress.onrender.com';

const upsertMeta = (attrName, attrValue, content) => {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const removeMeta = (attrName, attrValue) => {
  if (typeof document === 'undefined') return;
  const el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
};

const upsertCanonical = (href) => {
  if (typeof document === 'undefined' || !href) return;
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

export const stripHtmlToText = (raw, maxLength = 200) => {
  if (!raw) return '';
  const cleaned = String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trim()}…`;
};

export const resolvePublicImageUrl = (coverImage, content = '') => {
  const siteOrigin = getSiteOrigin();
  const apiOrigin = (import.meta.env.VITE_API_BASE_URL || siteOrigin).replace(/\/+$/, '').replace(/\/api\/v1$/, '');
  const normalize = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('data:') || trimmed.includes('og-brand-card.png')) return '';
    if (trimmed.startsWith('https://')) return trimmed;
    if (trimmed.startsWith('http://') && !trimmed.includes('localhost') && !trimmed.includes('127.0.0.1')) {
      return `https://${trimmed.slice('http://'.length)}`;
    }
    if (trimmed.startsWith('/')) {
      return trimmed.startsWith('/uploads/') ? `${apiOrigin}${trimmed}` : `${siteOrigin}${trimmed}`;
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

export const applyArticleSeoMeta = ({
  title,
  description,
  content,
  coverImage,
  url,
  type = 'article',
}) => {
  if (typeof document === 'undefined') return;
  const cleanTitle = title?.trim() || DEFAULT_TITLE;
  const cleanDesc = stripHtmlToText(description || content) || cleanTitle;
  const imageUrl = resolvePublicImageUrl(coverImage, content);
  const pageUrl = url || window.location.href;

  document.title = `${cleanTitle} | ${SITE_NAME}`;
  upsertCanonical(pageUrl);

  upsertMeta('name', 'description', cleanDesc);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:url', pageUrl);
  upsertMeta('property', 'og:title', cleanTitle);
  upsertMeta('property', 'og:description', cleanDesc);

  if (imageUrl) {
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:secure_url', imageUrl);
    upsertMeta('property', 'og:image:alt', cleanTitle);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:image', imageUrl);
  } else {
    removeMeta('property', 'og:image');
    removeMeta('property', 'og:image:secure_url');
    removeMeta('property', 'og:image:alt');
    upsertMeta('name', 'twitter:card', 'summary');
    removeMeta('name', 'twitter:image');
  }

  upsertMeta('name', 'twitter:url', pageUrl);
  upsertMeta('name', 'twitter:title', cleanTitle);
  upsertMeta('name', 'twitter:description', cleanDesc);
};

export const resetDefaultSeoMeta = () => {
  if (typeof document === 'undefined') return;
  const origin = getSiteOrigin();

  document.title = DEFAULT_TITLE;
  upsertMeta('name', 'description', DEFAULT_DESCRIPTION);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:url', `${origin}/`);
  upsertMeta('property', 'og:title', 'BEFA Press');
  upsertMeta('property', 'og:description', 'Independent Ethiopian journalism, breaking news, analysis, and opinions.');
  removeMeta('property', 'og:image');
  removeMeta('property', 'og:image:secure_url');
  removeMeta('property', 'og:image:alt');
  upsertMeta('name', 'twitter:card', 'summary');
  upsertMeta('name', 'twitter:url', `${origin}/`);
  upsertMeta('name', 'twitter:title', 'BEFA Press');
  upsertMeta('name', 'twitter:description', 'Independent Ethiopian journalism, breaking news, analysis, and opinions.');
  removeMeta('name', 'twitter:image');
};
