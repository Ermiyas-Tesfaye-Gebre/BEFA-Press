/**
 * Shared localization helpers for categories across Navigation, CategoryPage, Home, and Footer.
 * Prioritizes database-provided Amharic fields (nameAmharic) when Amharic is active,
 * then falls back to i18n dictionary keys by slug (hyphen or underscore), then English name.
 */

const DESCRIPTION_FALLBACKS_AM = {
  'public health': 'የህዝብ ጤና',
  'technology in the world trend': 'የዓለም አቀፍ ቴክኖሎጂ አዝማሚያዎች',
};

export function isAmharicLanguage(language) {
  return (language || '').toLowerCase().startsWith('am');
}

export function getLocalizedCategoryName(category, slugOrFallback, t, language) {
  const isAmharic = isAmharicLanguage(language);
  const rawSlug = (category?.slug || slugOrFallback || '').toString().trim().toLowerCase();
  const underscoreSlug = rawSlug.replace(/-/g, '_');

  if (isAmharic) {
    if (category?.nameAmharic && category.nameAmharic.trim()) {
      return category.nameAmharic.trim();
    }
    if (rawSlug) {
      const bySlug = t(`categories.${rawSlug}`, { defaultValue: '' });
      if (bySlug) return bySlug;
    }
    if (underscoreSlug) {
      const byUnderscore = t(`categories.${underscoreSlug}`, { defaultValue: '' });
      if (byUnderscore) return byUnderscore;
    }
  }

  if (category?.name && category.name.trim()) {
    return category.name.trim();
  }
  if (rawSlug) {
    const enBySlug = t(`categories.${rawSlug}`, { defaultValue: '' });
    if (enBySlug) return enBySlug;
  }
  if (underscoreSlug) {
    const enByUnderscore = t(`categories.${underscoreSlug}`, { defaultValue: '' });
    if (enByUnderscore) return enByUnderscore;
  }

  return rawSlug ? rawSlug.replace(/-/g, ' ') : '';
}

export function getLocalizedCategoryDescription(category, slug, t, language) {
  const isAmharic = isAmharicLanguage(language);
  const rawSlug = (category?.slug || slug || '').toString().trim().toLowerCase();
  const underscoreSlug = rawSlug.replace(/-/g, '_');

  if (isAmharic) {
    if (category?.descriptionAmharic && category.descriptionAmharic.trim()) {
      return category.descriptionAmharic.trim();
    }
    const rawDescKey = (category?.description || '').trim().toLowerCase();
    if (rawDescKey && DESCRIPTION_FALLBACKS_AM[rawDescKey]) {
      return DESCRIPTION_FALLBACKS_AM[rawDescKey];
    }
    if (rawSlug) {
      const bySlug = t(`category_descriptions.${rawSlug}`, { defaultValue: '' });
      if (bySlug) return bySlug;
    }
    if (underscoreSlug) {
      const byUnderscore = t(`category_descriptions.${underscoreSlug}`, { defaultValue: '' });
      if (byUnderscore) return byUnderscore;
    }
  }

  return category?.description || '';
}
