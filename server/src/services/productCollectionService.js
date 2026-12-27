import {
  loadPublishedProducts,
  paginate,
  parsePagination,
} from '../utils/productNormalizer.js';

const VERTICAL_COLLECTIONS = {
  industrial: {
    key: 'industrial',
    title: 'Industrial & Commercial Products',
    categories: [
      'Machinery, Tools & Industrial Equipment',
      'Metals, Minerals & Raw Materials',
      'Construction & Building Materials',
      'Safety & Protective Equipment',
      'Marine, Shipping & Logistics Equipment',
    ],
    filterGroups: [
      { label: 'All Industrial', value: '' },
      { label: 'Industrial Machinery', value: 'Industrial Pumps,CNC Machines,Manufacturing Machines' },
      { label: 'Safety & Protective', value: 'Fall Protection,Safety' },
      { label: 'Warehouse & Logistics', value: 'Warehouse Racking,Shipping' },
    ],
  },
  agriculture: {
    key: 'agriculture',
    title: 'Agricultural & Food Products',
    categories: [
      'Agriculture & Agricultural Commodities',
      'Food, Fruits & Beverages',
    ],
    filterGroups: [
      { label: 'All Agriculture & Food', value: '' },
      { label: 'Grains & Cereals', value: 'Grains' },
      { label: 'Farming Equipment', value: 'Farming Equipment' },
      { label: 'Spices & Processed Food', value: 'Spices,Processed Food' },
    ],
  },
  electronics: {
    key: 'electronics',
    title: 'Electronics & Technology Products',
    categories: [
      'Electronics & Electrical Equipment',
      'Renewable Energy & Power Equipment',
    ],
    filterGroups: [
      { label: 'All Electronics', value: '' },
      { label: 'Electronic Components', value: 'Electronic Components' },
      { label: 'Power & Solar Equipment', value: 'Solar Inverters,Electrical Equipment' },
      { label: 'Semiconductors & Computers', value: 'Semiconductors,Computers' },
    ],
  },
  automotive: {
    key: 'automotive',
    title: 'Automotive & Transportation Products',
    categories: ['Automobiles & Automotive Components'],
    filterGroups: [
      { label: 'All Automotive', value: '' },
      { label: 'Brake Systems', value: 'Brake Systems' },
      { label: 'Engine Components', value: 'Engine Components' },
      { label: 'Commercial Vehicles', value: 'Commercial Vehicles' },
    ],
  },
  medical: {
    key: 'medical',
    title: 'Medical & Healthcare Products',
    categories: ['Medical, Healthcare & Pharmaceuticals'],
    filterGroups: [
      { label: 'All Medical & Healthcare', value: '' },
      { label: 'Diagnostic Devices', value: 'Diagnostic Devices' },
      { label: 'Hospital & Lab Equipment', value: 'Hospital Furniture,Laboratory Equipment' },
      { label: 'Surgical Consumables', value: 'Surgical Consumables' },
    ],
  },
  consumer: {
    key: 'consumer',
    title: 'Consumer & Lifestyle Products',
    categories: [
      'Textiles, Apparel & Garments',
      'Furniture, Home & Interior Products',
      'Consumer Goods & General Merchandise',
    ],
    filterGroups: [
      { label: 'All Consumer & Lifestyle', value: '' },
      { label: 'Clothing & Garments', value: 'Ready-Made Garments,Fabrics & Yarns' },
      { label: 'Furniture & Interiors', value: 'Office Furniture,Home Furnishings' },
      { label: 'Home & Personal Care', value: 'Home Appliances,Personal Care,Kitchenware' },
    ],
  },
};

export async function getRecommendedProducts(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();

  const currentId = String(query.productId || '').trim().toLowerCase();
  const requestedCategory = String(query.category || '').trim().toLowerCase();
  const requestedSubcategory = String(query.subcategory || '')
    .trim()
    .toLowerCase();
  const historyTokens = String(query.history || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const keywordTokens = String(query.keywords || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  // Exclude the product currently being viewed
  const candidates = items.filter(
    (p) => p.id.toLowerCase() !== currentId && p.slug.toLowerCase() !== currentId
  );

  const hasContext =
    Boolean(requestedCategory) ||
    Boolean(requestedSubcategory) ||
    historyTokens.length > 0 ||
    keywordTokens.length > 0;

  const scored = candidates.map((product) => {
    let score = 0;
    const catLower = product.category.toLowerCase();
    const subLower = product.subcategory.toLowerCase();
    const textPool = [
      product.productName,
      product.category,
      product.subcategory,
      ...(product.keywords || []),
      ...(product.technicalSpecifications || []).map(
        (s) => `${s.label} ${s.value}`
      ),
    ]
      .join(' ')
      .toLowerCase();

    const reasons = [];
    if (requestedCategory && catLower.includes(requestedCategory)) {
      score += 5;
      reasons.push(`Matches ${product.category}`);
    }
    if (requestedSubcategory && subLower.includes(requestedSubcategory)) {
      score += 4;
      reasons.push(`Similar subcategory (${product.subcategory})`);
    }
    const matchedKeywords = keywordTokens.filter((kw) => textPool.includes(kw));
    if (matchedKeywords.length > 0) {
      score += matchedKeywords.length * 2;
      reasons.push(`Related specs (${matchedKeywords.slice(0, 2).join(', ')})`);
    }
    const matchedHistory = historyTokens.filter((hist) => textPool.includes(hist));
    if (matchedHistory.length > 0) {
      score += matchedHistory.length * 2;
      reasons.push(`Based on your recent search "${matchedHistory[0]}"`);
    }
    if (!hasContext && product.featured) {
      score += 1;
      reasons.push('Highlighted marketplace listing');
    }
    const recommendationReason =
      reasons.length > 0
        ? reasons.slice(0, 2).join(' · ')
        : `Published in ${product.category}`;
    return {
      product: { ...product, recommendationReason },
      score,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(b.product.createdAt) - new Date(a.product.createdAt);
  });

  const sortedItems = scored.map((entry) => entry.product);

  return {
    dataSource,
    recommendationMode: hasContext
      ? historyTokens.length > 0
        ? 'history_and_context'
        : 'category_and_similarity'
      : 'category_discovery',
    notice:
      dataSource === 'demo_data'
        ? 'Recommendations are computed from published demonstration product attributes (category, subcategory, specifications, and search history) without fabricated popularity metrics.'
        : null,
    ...paginate(sortedItems, paginationParams),
  };
}

export async function getProductsByCountry(query = {}) {
  const paginationParams = parsePagination(query, 8);
  const { items, dataSource } = await loadPublishedProducts();
  const country = String(query.country || '').trim().toLowerCase();

  // Compute available countries from real available records
  const countryMap = new Map();
  for (const item of items) {
    const c = item.countryOfOrigin;
    if (!c) continue;
    countryMap.set(c, (countryMap.get(c) || 0) + 1);
  }
  const availableCountries = [...countryMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const filtered = country
    ? items.filter((p) => p.countryOfOrigin.toLowerCase() === country)
    : items;

  return {
    dataSource,
    selectedCountry: query.country ? String(query.country).trim() : '',
    availableCountries,
    ...paginate(filtered, paginationParams),
  };
}

export async function getExportProducts(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();
  const category = String(query.category || '').trim().toLowerCase();

  // Only claim export-ready when data genuinely supports it
  let filtered = items.filter(
    (p) =>
      p.exportReady === true &&
      (p.tradeClassification === 'export' || p.tradeClassification === 'both')
  );

  const exportCategories = [...new Set(filtered.map((p) => p.category))];

  if (category) {
    filtered = filtered.filter((p) =>
      p.category.toLowerCase().includes(category)
    );
  }

  return {
    dataSource,
    exportCategories,
    notice:
      'Only products with explicit export availability and supporting export documentation records are listed here. Pricing shown is indicative.',
    ...paginate(filtered, paginationParams),
  };
}

export async function getImportProducts(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();
  const destination = String(query.destination || '').trim().toLowerCase();
  const category = String(query.category || '').trim().toLowerCase();

  let filtered = items.filter(
    (p) => p.tradeClassification === 'import' || p.tradeClassification === 'both'
  );

  const availableDestinations = [
    ...new Set(filtered.flatMap((p) => p.destinationMarkets || [])),
  ].sort();

  if (destination) {
    filtered = filtered.filter((p) =>
      (p.destinationMarkets || []).some((m) =>
        m.toLowerCase().includes(destination)
      )
    );
  }

  if (category) {
    filtered = filtered.filter((p) =>
      p.category.toLowerCase().includes(category)
    );
  }

  return {
    dataSource,
    availableDestinations,
    notice:
      'Import requirements shown reflect product record metadata only and do not constitute formal customs or legal advice.',
    ...paginate(filtered, paginationParams),
  };
}

export async function getVerticalCollection(collectionKey, query = {}) {
  const config = VERTICAL_COLLECTIONS[collectionKey];
  if (!config) return null;

  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();
  const subcategoryTokens = String(query.subcategory || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  let filtered = items.filter((p) =>
    config.categories.some(
      (cat) => cat.toLowerCase() === p.category.toLowerCase()
    )
  );

  if (subcategoryTokens.length > 0) {
    filtered = filtered.filter((p) => {
      const subLower = (p.subcategory || '').toLowerCase();
      const kwLower = (p.keywords || []).join(' ').toLowerCase();
      return subcategoryTokens.some(
        (tok) => subLower.includes(tok) || kwLower.includes(tok)
      );
    });
  }

  return {
    collection: config.key,
    title: config.title,
    filterGroups: config.filterGroups,
    dataSource,
    ...paginate(filtered, paginationParams),
  };
}
