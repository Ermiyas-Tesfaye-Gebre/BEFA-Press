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

export const resolvePublicImageUrl = (coverImage) => {
  const siteOrigin = getSiteOrigin();
  const defaultImage = `${siteOrigin}/brand/og-brand-card.png`;
  if (!coverImage || typeof coverImage !== 'string') return defaultImage;
  const trimmed = coverImage.trim();
  if (!trimmed) return defaultImage;
  if (trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('http://') && !trimmed.includes('localhost') && !trimmed.includes('127.0.0.1')) {
    return `https://${trimmed.slice('http://'.length)}`;
  }
  if (trimmed.startsWith('/')) {
    return `${siteOrigin}${trimmed}`;
  }
  return defaultImage;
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
  const cleanDesc = stripHtmlToText(description || content) || DEFAULT_DESCRIPTION;
  const imageUrl = resolvePublicImageUrl(coverImage);
  const pageUrl = url || window.location.href;

  document.title = `${cleanTitle} | ${SITE_NAME}`;
  upsertCanonical(pageUrl);

  upsertMeta('name', 'description', cleanDesc);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:url', pageUrl);
  upsertMeta('property', 'og:title', cleanTitle);
  upsertMeta('property', 'og:description', cleanDesc);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:image:secure_url', imageUrl);
  upsertMeta('property', 'og:image:alt', cleanTitle);

  upsertMeta('property', 'twitter:card', 'summary_large_image');
  upsertMeta('property', 'twitter:url', pageUrl);
  upsertMeta('property', 'twitter:title', cleanTitle);
  upsertMeta('property', 'twitter:description', cleanDesc);
  upsertMeta('property', 'twitter:image', imageUrl);
};

export const resetDefaultSeoMeta = () => {
  if (typeof document === 'undefined') return;
  const origin = getSiteOrigin();
  const defaultImg = `${origin}/brand/og-brand-card.png`;

  document.title = DEFAULT_TITLE;
  upsertMeta('name', 'description', DEFAULT_DESCRIPTION);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:url', `${origin}/`);
  upsertMeta('property', 'og:title', DEFAULT_TITLE);
  upsertMeta('property', 'og:description', 'Your trusted source for Ethiopian news and intellectual opinions.');
  upsertMeta('property', 'og:image', defaultImg);
  upsertMeta('property', 'twitter:url', `${origin}/`);
  upsertMeta('property', 'twitter:title', DEFAULT_TITLE);
  upsertMeta('property', 'twitter:description', 'Your trusted source for Ethiopian news and intellectual opinions.');
  upsertMeta('property', 'twitter:image', defaultImg);
};
