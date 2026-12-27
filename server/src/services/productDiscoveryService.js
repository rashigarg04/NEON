import Supplier from '../models/Supplier.js';
import { DEMO_SUPPLIERS_DATA } from '../data/suppliersData.js';
import { loadPublishedProducts, paginate, parsePagination } from '../utils/productNormalizer.js';
import { publicStatus } from '../utils/publicStatus.js';

const SORTERS = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => comparePrice(a, b, 1),
  price_desc: (a, b) => comparePrice(a, b, -1),
  moq_asc: (a, b) => a.minimumOrderQuantity - b.minimumOrderQuantity,
  name_asc: (a, b) => a.productName.localeCompare(b.productName),
  popular: (a, b) => b.activityScore - a.activityScore,
};

// Products without a price always go last, in both directions.
function comparePrice(a, b, direction) {
  if (a.indicativePrice === null) return b.indicativePrice === null ? 0 : 1;
  if (b.indicativePrice === null) return -1;
  return (a.indicativePrice - b.indicativePrice) * direction;
}

const lower = (value) => String(value ?? '').trim().toLowerCase();
const text = (value) => lower(Array.isArray(value) ? value[0] : value);

function badRequest(message) {
  return Object.assign(new Error(message), { statusCode: 400 });
}

function number(query, key) {
  const raw = text(query[key]);
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    throw badRequest(`${key} must be a number of 0 or more.`);
  }
  return value;
}

export function parseFilters(query = {}) {
  const filters = {
    q: text(query.q).slice(0, 100),
    category: text(query.category),
    subcategory: text(query.subcategory),
    originCountry: text(query.originCountry),
    supplierCountry: text(query.supplierCountry),
    availability: text(query.availability),
    verificationStatus: text(query.verificationStatus),
    currency: text(query.currency) || 'usd',
    minPrice: number(query, 'minPrice'),
    maxPrice: number(query, 'maxPrice'),
    maxMoq: number(query, 'maxMoq'),
    sort: text(query.sort) || 'newest',
  };
  if (filters.minPrice !== null && filters.maxPrice !== null && filters.minPrice > filters.maxPrice) {
    throw badRequest('minPrice cannot be greater than maxPrice.');
  }
  if (!Object.hasOwn(SORTERS, filters.sort)) {
    throw badRequest(`sort must be one of: ${Object.keys(SORTERS).join(', ')}.`);
  }
  return filters;
}

// Adds the linked supplier's country and verification status to each product.
export function attachSuppliers(products, suppliers) {
  const lookup = new Map();
  for (const s of suppliers) {
    lookup.set(s.slug, s);
    if (s._id) lookup.set(String(s._id), s);
  }
  return products.map((p) => {
    const s = lookup.get(p.supplierId) || lookup.get(p.supplierSlug);
    return {
      ...p,
      supplierCountry: s?.countryOfOperation || '',
      supplierVerificationStatus: s?.verificationStatus || 'unverified',
    };
  });
}

export function applyFilters(products, f) {
  const same = (actual, wanted) => !wanted || lower(actual) === wanted;
  const usesPrice = f.minPrice !== null || f.maxPrice !== null;
  const words = f.q ? f.q.split(/\s+/) : [];
const matchesSearch = (p) => {
  const content = lower(
    [p.productName, p.description, p.category, p.subcategory, p.supplierName, p.modelNumber, ...(p.keywords || [])].join(' ')
  );
  return words.every((word) => content.includes(word));
};

  return products
    .filter(
      (p) =>
        matchesSearch(p) &&
        same(p.category, f.category) &&
        same(p.subcategory, f.subcategory) &&
        same(p.countryOfOrigin, f.originCountry) &&
        same(p.supplierCountry, f.supplierCountry) &&
        same(p.availabilityStatus, f.availability) &&
        same(p.supplierVerificationStatus, f.verificationStatus) &&
        (f.maxMoq === null || p.minimumOrderQuantity <= f.maxMoq) &&
        (!usesPrice ||
          (p.indicativePrice !== null &&
            lower(p.currency) === f.currency &&
            (f.minPrice === null || p.indicativePrice >= f.minPrice) &&
            (f.maxPrice === null || p.indicativePrice <= f.maxPrice)))
    )
    .sort(SORTERS[f.sort]);
}

// Values for the frontend dropdowns, taken from the real catalogue.
export function buildOptions(products) {
  const unique = (key) => [...new Set(products.map((p) => p[key]).filter(Boolean))].sort();
  return {
    categories: unique('category'),
    subcategories: unique('subcategory'),
    originCountries: unique('countryOfOrigin'),
    supplierCountries: unique('supplierCountry'),
    availability: unique('availabilityStatus'),
    supplierVerificationStatus: publicStatus(s),
    sorts: Object.keys(SORTERS),
    suggestions: [...new Set([...unique('productName'), ...unique('category'), ...unique('supplierName')])],
  };
}

export async function discoverProducts(query) {
  const filters = parseFilters(query);
  const { items, dataSource } = await loadPublishedProducts();
  const suppliers =
    dataSource === 'mongodb'
      ? await Supplier.find({ isActive: true }).lean()
      : DEMO_SUPPLIERS_DATA.filter((s) => s.isActive);

  const products = attachSuppliers(items, suppliers);

  return {
    ...paginate(applyFilters(products, filters), parsePagination(query, 12)),
    options: {
  ...buildOptions(products),
  subcategories: buildOptions(
    products.filter((p) => !filters.category || lower(p.category) === filters.category)
  ).subcategories,
},
    dataSource,
  };
}
