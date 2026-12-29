import mongoose from 'mongoose';
import { CATEGORIES_DATA } from '../data/categoriesData.js';

/**
 * PHASE 3 INTEGRATION POINT FOR MONGODB PRODUCT MODEL
 * ---------------------------------------------------
 * A dedicated Product Mongoose model has not yet been introduced in this phase
 * to avoid creating conflicting schemas before the catalog phase.
 *
 * When a `Product` model is registered (`mongoose.model('Product', schema)`),
 * `searchProducts()` automatically queries MongoDB using case-insensitive regex
 * filters across name, category, keywords, description, supplierName,
 * manufacturer, and countryOfOrigin.
 *
 * Until that model exists and MongoDB is connected, the service transparently
 * uses the clearly labelled `REFERENCE_CATALOG` below so search workflows can
 * be tested end-to-end WITHOUT fabricating verified suppliers or confirmed prices.
 */

export const CATEGORIES = CATEGORIES_DATA.map((c) => c.name);

const CATEGORY_ALIAS_MAP = {
  'machinery, tools & industrial equipment': 'industrial machinery',
  'electronics & electrical equipment': 'electronics',
  'agriculture & agricultural commodities': 'agricultural products',
  'food, fruits & beverages': 'food and beverages',
  'medical, healthcare & pharmaceuticals': 'medical equipment',
  'automobiles & automotive components': 'automotive products',
  'renewable energy & power equipment': 'electronics',
};

function matchesCategory(itemCategory, requestedCategory) {
  const itemLower = String(itemCategory || '').toLowerCase();
  const reqLower = String(requestedCategory || '').toLowerCase();
  if (!reqLower) return true;
  if (itemLower.includes(reqLower) || reqLower.includes(itemLower)) {
    return true;
  }
  const alias = CATEGORY_ALIAS_MAP[reqLower];
  return Boolean(alias && itemLower.includes(alias));
}

export const POPULAR_KEYWORDS = [
  'Industrial Machinery',
  'Water Pumps',
  'Electronic Components',
  'Agricultural Products',
  'Medical Equipment',
  'Automotive Parts',
  'Food and Beverages',
  'Solar Inverters',
];

const REFERENCE_CATALOG = [
  {
    id: 'ref-ind-001',
    name: 'Industrial Centrifugal Water Pump',
    hsCode: '8413.70',
    category: 'Industrial Machinery',
    keywords: ['water pump', 'centrifugal', 'industrial', 'fluid handling', 'dubai'],
    description:
      'High-capacity stainless steel centrifugal water pump designed for commercial irrigation, manufacturing cooling lines, and municipal water transfer.',
    countryOfOrigin: 'India',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '25 Units',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-ind-002',
    name: 'CNC 3-Axis Milling Machine',
    category: 'Industrial Machinery',
    keywords: ['cnc', 'milling', 'machinery', 'metalworking', 'precision'],
    description:
      'Automated 3-axis CNC vertical milling unit suited for industrial fabrication shops, die casting prototypes, and precision component manufacturing.',
    countryOfOrigin: 'Germany',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '1 Unit',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-ele-001',
    name: 'Commercial Grid-Tie Solar Inverter',
    category: 'Electronics',
    keywords: ['solar', 'inverter', 'electronics', 'power', 'renewable'],
    description:
      'Three-phase grid-tie photovoltaic inverter engineered for commercial rooftops, warehouse installations, and export energy projects.',
    countryOfOrigin: 'China',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '10 Units',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-ele-002',
    name: 'Surface-Mount Microcontroller Modules',
    category: 'Electronics',
    keywords: ['electronic components', 'microcontroller', 'pcb', 'iot', 'semiconductor'],
    description:
      'Bulk electronic component reels for industrial automation boards, telemetry controllers, and embedded B2B hardware assemblies.',
    countryOfOrigin: 'Singapore',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '500 Pieces',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-agr-001',
    name: 'Multi-Crop Tractor Harvester Attachment',
    category: 'Agricultural Products',
    keywords: ['agricultural machinery', 'harvester', 'farming', 'tractor', 'india'],
    description:
      'Heavy-duty harvesting attachment designed for wheat, grain, and regional bulk farm operations with export crating support.',
    countryOfOrigin: 'India',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '5 Units',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-agr-002',
    name: 'Bulk Grade-A Basmati Rice',
    category: 'Food and Beverages',
    keywords: ['rice', 'food', 'beverages', 'agricultural', 'bulk', 'grain'],
    description:
      'Export-packaged long-grain rice intended for wholesale distributors, hospitality suppliers, and international retail chains.',
    countryOfOrigin: 'India',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '10 Metric Tons',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-med-001',
    name: 'Digital Patient Vital Signs Monitor',
    category: 'Medical Equipment',
    keywords: ['medical equipment', 'monitor', 'hospital', 'diagnostic', 'bulk'],
    description:
      'Portable multi-parameter hospital monitor with ECG, SpO2, and NIBP modules suitable for institutional bulk procurement.',
    countryOfOrigin: 'Japan',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '20 Units',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-med-002',
    name: 'Sterile Surgical Disposable Kit',
    category: 'Medical Equipment',
    keywords: ['medical', 'surgical', 'healthcare', 'disposable', 'bulk'],
    description:
      'Bulk packaged clinical consumable kits prepared for hospital supply distributors and international healthcare tenders.',
    countryOfOrigin: 'United States',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '200 Kits',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-aut-001',
    name: 'Ceramic Disc Brake Pad Sets',
    category: 'Automotive Products',
    keywords: ['automotive parts', 'brake pads', 'vehicle', 'oem', 'spare parts'],
    description:
      'Low-noise ceramic brake pad assemblies designed for commercial fleet maintenance and international aftermarket distribution.',
    countryOfOrigin: 'South Korea',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '100 Sets',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
  {
    id: 'ref-aut-002',
    name: 'Heavy-Duty Commercial Vehicle Alternator',
    category: 'Automotive Products',
    keywords: ['automotive', 'alternator', 'truck', 'electrical', 'parts'],
    description:
      'Replacement 24V alternator built for long-haul trucks, industrial generators, and fleet spare parts exporters.',
    countryOfOrigin: 'Germany',
    supplierName: 'Reference Supplier Listing (Unverified)',
    manufacturer: 'Unassigned — Demo Catalog Record',
    moq: '30 Units',
    indicativePrice: null,
    imageUrl: null,
    isReferenceRecord: true,
    verified: false,
  },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getMongoProductModel() {
  if (mongoose.connection.readyState !== 1) return null;
  return mongoose.models.Product || null;
}

function normalizeMongoRecord(doc) {
  return {
    id: String(doc._id || doc.id),
    name: doc.productName || doc.name || 'Unnamed Product',
    hsCode: doc.hsCode || '',
    category: doc.category || 'Uncategorized',
    keywords: Array.isArray(doc.keywords) ? doc.keywords : [],
    description: doc.description || '',
    countryOfOrigin: doc.countryOfOrigin || 'Not specified',
    supplierName: doc.supplierName || 'Not specified',
    manufacturer: doc.manufacturer || doc.supplierName || 'Not specified',
    moq: doc.moq || 'On request',
    indicativePrice:
      doc.indicativePrice !== undefined ? doc.indicativePrice : null,
    imageUrl: doc.imageUrl || null,
    isReferenceRecord: false,
    verified: Boolean(doc.verified),
  };
}

function matchesText(record, term) {
  const haystack = [
    record.name,
    record.hsCode || '',
    record.category,
    ...(record.keywords || []),
    record.description,
    record.supplierName,
    record.manufacturer,
    record.countryOfOrigin,
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(term);
}

export async function searchProducts({
  q = '',
  category = '',
  location = '',
  hsCode = '',
  keywords = [],
  limit = 20,
} = {}) {
  const trimmedQuery = String(q).trim();
  const trimmedCategory = String(category).trim();
  const trimmedLocation = String(location).trim();
  const trimmedHsCode = String(hsCode).trim();
  const cleanKeywords = Array.isArray(keywords)
    ? keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
    : [];

  const ProductModel = getMongoProductModel();

  if (ProductModel) {
    const filter = {};
    if (trimmedCategory) {
      filter.category = new RegExp(escapeRegex(trimmedCategory), 'i');
    }
    if (trimmedLocation) {
      filter.countryOfOrigin = new RegExp(escapeRegex(trimmedLocation), 'i');
    }
    if (trimmedHsCode) {
      filter.hsCode = new RegExp(escapeRegex(trimmedHsCode), 'i');
    }
    if (trimmedQuery) {
      const rx = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { productName: rx },
        { name: rx },
        { hsCode: rx },
        { category: rx },
        { keywords: rx },
        { description: rx },
        { supplierName: rx },
        { manufacturer: rx },
        { countryOfOrigin: rx },
      ];
    }

    const docs = await ProductModel.find(filter)
      .limit(Math.min(Number(limit) || 20, 50))
      .lean();

    return {
      results: docs.map(normalizeMongoRecord),
      total: docs.length,
      dataSource: 'mongodb',
      notice: null,
    };
  }

  // Fallback to clearly labelled non-verified reference catalog until Product model exists
  let filtered = [...REFERENCE_CATALOG];

  if (trimmedCategory) {
    filtered = filtered.filter((item) =>
      matchesCategory(item.category, trimmedCategory)
    );
  }

  if (trimmedHsCode) {
    const hsLower = trimmedHsCode.toLowerCase();
    filtered = filtered.filter((item) =>
      String(item.hsCode || '').toLowerCase().includes(hsLower)
    );
  }

  if (trimmedLocation) {
    const locLower = trimmedLocation.toLowerCase();
    const locationMatched = filtered.filter((item) =>
      item.countryOfOrigin.toLowerCase().includes(locLower)
    );
    // Keep non-empty location narrowing; otherwise preserve items for destination delivery queries
    if (locationMatched.length > 0) {
      filtered = locationMatched;
    }
  }

  if (trimmedQuery || cleanKeywords.length > 0) {
    const queryLower = trimmedQuery.toLowerCase();
    const queryTokens = [
      ...new Set([
        ...cleanKeywords,
        ...queryLower
          .split(/\s+/)
          .map((t) => t.trim())
          .filter((t) => t.length >= 2),
      ]),
    ];

    const scored = filtered
      .map((item) => {
        let score = 0;
        if (queryLower && matchesText(item, queryLower)) {
          score += 5;
        }
        for (const token of queryTokens) {
          if (item.name.toLowerCase().includes(token)) score += 3;
          else if (item.category.toLowerCase().includes(token)) score += 2;
          else if (
            item.keywords.some((kw) => kw.toLowerCase().includes(token))
          ) {
            score += 2;
          } else if (matchesText(item, token)) {
            score += 1;
          }
        }
        return { item, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);

    filtered = scored.map(({ item }) => item);
  }

  const maxItems = Math.min(Number(limit) || 20, 50);
  const results = filtered.slice(0, maxItems);

  return {
    results,
    total: results.length,
    dataSource: 'reference_catalog',
    notice:
      'Showing reference catalog records because the MongoDB Product model is not connected yet. Supplier names are unverified placeholders and indicative pricing is shown as Quote on Request.',
  };
}

export async function getSuggestions({ q = '', category = '' } = {}) {
  const normalized = String(q).trim().toLowerCase();
  const catFilter = String(category).trim().toLowerCase();

  const pool = new Set(POPULAR_KEYWORDS);
  for (const item of REFERENCE_CATALOG) {
    if (!catFilter || item.category.toLowerCase().includes(catFilter)) {
      pool.add(item.name);
      pool.add(item.category);
    }
  }

  const allSuggestions = [...pool];
  const matched = normalized
    ? allSuggestions.filter((s) => s.toLowerCase().includes(normalized))
    : allSuggestions;

  return {
    suggestions: matched.slice(0, 8),
    popularKeywords: POPULAR_KEYWORDS,
    categories: CATEGORIES,
  };
}
