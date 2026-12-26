import { env } from '../config/env.js';
import { CATEGORIES, searchProducts } from './productSearchService.js';

const STOP_WORDS = new Set([
  'i',
  'me',
  'my',
  'we',
  'need',
  'want',
  'looking',
  'for',
  'find',
  'show',
  'give',
  'get',
  'buy',
  'purchase',
  'bulk',
  'with',
  'availability',
  'available',
  'delivery',
  'ship',
  'shipping',
  'to',
  'in',
  'from',
  'of',
  'the',
  'a',
  'an',
  'and',
  'or',
  'suppliers',
  'supplier',
  'manufacturers',
  'manufacturer',
  'exporters',
  'exporter',
  'please',
]);

const KNOWN_LOCATIONS = [
  'India',
  'Dubai',
  'UAE',
  'United Arab Emirates',
  'Germany',
  'China',
  'Singapore',
  'Japan',
  'United States',
  'USA',
  'UK',
  'United Kingdom',
  'South Korea',
  'Europe',
];

const CATEGORY_HINTS = [
  {
    category: 'Industrial Machinery',
    terms: ['industrial', 'pump', 'pumps', 'machinery', 'machine', 'cnc', 'milling'],
  },
  {
    category: 'Electronics',
    terms: ['electronic', 'electronics', 'solar', 'inverter', 'pcb', 'microcontroller', 'chip'],
  },
  {
    category: 'Agricultural Products',
    terms: ['agricultural', 'agriculture', 'farming', 'tractor', 'harvester', 'crop'],
  },
  {
    category: 'Food and Beverages',
    terms: ['food', 'beverage', 'beverages', 'rice', 'grain', 'spice', 'spices'],
  },
  {
    category: 'Medical Equipment',
    terms: ['medical', 'hospital', 'surgical', 'diagnostic', 'monitor', 'healthcare'],
  },
  {
    category: 'Automotive Products',
    terms: ['automotive', 'brake', 'alternator', 'vehicle', 'truck', 'car', 'auto'],
  },
];

export function extractEntitiesFromQuery(query) {
  const raw = String(query || '').trim();
  const lower = raw.toLowerCase();

  // Extract approximate quantity (e.g., "500 industrial water pumps")
  const qtyMatch = lower.match(/\b(\d{1,6})\b/);
  const quantity = qtyMatch ? Number(qtyMatch[1]) : null;

  // Detect mentioned location/country/hub
  const detectedLocation =
    KNOWN_LOCATIONS.find((loc) => lower.includes(loc.toLowerCase())) || null;

  // Detect likely category
  let detectedCategory = null;
  for (const hint of CATEGORY_HINTS) {
    if (hint.terms.some((term) => lower.includes(term))) {
      detectedCategory = hint.category;
      break;
    }
  }
  if (!detectedCategory) {
    detectedCategory =
      CATEGORIES.find((cat) => lower.includes(cat.toLowerCase())) || null;
  }

  // Extract meaningful keywords
  const keywords = [
    ...new Set(
      lower
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
        .filter((word) => !/^\d+$/.test(word))
    ),
  ];

  return {
    quantity,
    location: detectedLocation,
    category: detectedCategory,
    keywords,
  };
}

/**
 * AI-Powered Product Discovery Service
 * ------------------------------------
 * Keeps any AI API keys strictly server-side (`process.env.AI_API_KEY`).
 * If no valid AI API key is configured, performs an honest keyword-matching
 * fallback and explicitly sets `aiUsed: false` so the frontend never misleads
 * users into thinking an LLM generated the response.
 */
export async function runAiProductSearch(query) {
  const trimmed = String(query || '').trim();
  const extracted = extractEntitiesFromQuery(trimmed);

  const hasAiKey = Boolean(env.aiApiKey && env.aiProvider);

  // Run keyword matching against product data (MongoDB when connected, reference otherwise)
  const searchPayload = await searchProducts({
    category: extracted.category || '',
    location: extracted.location === 'Dubai' ? '' : extracted.location || '',
    keywords: extracted.keywords,
    limit: 12,
  });

  if (!hasAiKey) {
    return {
      query: trimmed,
      aiUsed: false,
      mode: 'keyword_fallback',
      extracted,
      notice:
        'No AI API key is configured on the server (AI_API_KEY / AI_PROVIDER). Results below were matched using deterministic keyword, category, and location extraction — not an LLM.',
      ...searchPayload,
    };
  }

  // Clean integration seam for live LLM providers (OpenAI / Gemini / etc.)
  return {
    query: trimmed,
    aiUsed: false,
    mode: 'provider_integration_pending',
    extracted,
    notice: `AI_PROVIDER (${env.aiProvider}) detected, but live external provider call is not yet enabled in this environment. Showing deterministic keyword-matched results instead.`,
    ...searchPayload,
  };
}
