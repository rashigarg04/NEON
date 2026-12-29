const TRANSLATIONS = {
  en: {
    heroBadge: 'International B2B Export & Import Marketplace',
    heroTitleLead: 'Discover Global Products.',
    heroTitleAccent: 'Connect Worldwide.',
    exploreProducts: 'Explore Products',
    requestQuote: 'Request a Quote',
  },
  de: {
    heroBadge: 'Internationaler B2B-Export- & Import-Marktplatz',
    heroTitleLead: 'Globale Produkte entdecken.',
    heroTitleAccent: 'Weltweit vernetzen.',
    exploreProducts: 'Produkte entdecken',
    requestQuote: 'Angebot anfordern',
  },
  fr: {
    heroBadge: 'Place de marché B2B internationale export-import',
    heroTitleLead: 'Découvrez des produits mondiaux.',
    heroTitleAccent: 'Connectez-vous partout.',
    exploreProducts: 'Explorer les produits',
    requestQuote: 'Demander un devis',
  },
  es: {
    heroBadge: 'Mercado B2B internacional de exportación e importación',
    heroTitleLead: 'Descubre productos globales.',
    heroTitleAccent: 'Conéctate en todo el mundo.',
    exploreProducts: 'Explorar productos',
    requestQuote: 'Solicitar cotización',
  },
};

export function t(langCode, key) {
  const dict = TRANSLATIONS[langCode] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

export function formatLocalizedDate(date, langCode = 'en') {
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat(langCode || 'en', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  } catch {
    return new Date(date).toLocaleDateString();
  }
}

export function formatLocalizedNumber(value, langCode = 'en') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '';
  }
  try {
    return new Intl.NumberFormat(langCode || 'en').format(Number(value));
  } catch {
    return String(value);
  }
}
