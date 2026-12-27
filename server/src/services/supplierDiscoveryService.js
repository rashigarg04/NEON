import { listSuppliers } from './supplierService.js';
import { loadPublishedProducts, paginate, parsePagination } from '../utils/productNormalizer.js';

const SORTERS = {
  name_asc: (a, b) => a.companyName.localeCompare(b.companyName),
  name_desc: (a, b) => b.companyName.localeCompare(a.companyName),
  products: (a, b) => b.productCount - a.productCount || a.companyName.localeCompare(b.companyName),
};

const text = (value) => (typeof value === 'string' ? value.trim().toLowerCase().slice(0, 100) : '');
const unique = (values) => [...new Set(values.filter(Boolean))].sort();

export async function discoverSuppliers(query = {}) {
  const [{ suppliers, dataSource }, { items }] = await Promise.all([listSuppliers(), loadPublishedProducts()]);

  const all = suppliers.map((s) => {
    const products = items.filter(
      (p) => p.supplierSlug === s.slug || p.supplierId === s.id || p.supplierName.toLowerCase() === s.companyName.toLowerCase()
    );
    return { ...s, productCount: products.length, categories: unique(products.map((p) => p.category)) };
  });

  const words = text(query.q).split(/\s+/).filter(Boolean);
  const country = text(query.country);
  const status = text(query.verificationStatus);
  const category = text(query.category);

  const matches = all.filter((s) => {
    const content = [s.companyName, s.profileDescription, s.city, ...s.productPortfolio, ...s.manufacturingCapabilities]
      .join(' ')
      .toLowerCase();
    return (
      words.every((word) => content.includes(word)) &&
      (!country || s.countryOfOperation.toLowerCase() === country) &&
      (!status || s.verificationStatus === status) &&
      (!category || s.categories.some((c) => c.toLowerCase() === category))
    );
  });
  const sort = Object.hasOwn(SORTERS, text(query.sort)) ? text(query.sort) : 'name_asc';
  matches.sort(SORTERS[sort]);

  return {
    ...paginate(matches, parsePagination(query, 9)),
    options: {
      countries: unique(all.map((s) => s.countryOfOperation)),
      categories: unique(all.flatMap((s) => s.categories)),
    },
    dataSource,
  };
}