import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { discoverProductsApi } from '../services/productDiscoveryService';
import CompareTable from '../components/CompareTable';

const DROPDOWNS = [
  ['category', 'Category', 'categories'],
  ['subcategory', 'Subcategory', 'subcategories'],
  ['originCountry', 'Origin country', 'originCountries'],
  ['supplierCountry', 'Supplier country', 'supplierCountries'],
  ['availability', 'Availability', 'availability'],
  ['verificationStatus', 'Supplier verification', 'verificationStatuses'],
];
const NUMBERS = [
  ['minPrice', 'Minimum price (USD)'],
  ['maxPrice', 'Maximum price (USD)'],
  ['maxMoq', 'Highest MOQ you can order'],
];
const SORTS = {
  newest: 'Newest first',
  price_asc: 'Price: low to high',
  price_desc: 'Price: high to low',
  moq_asc: 'Lowest MOQ',
  name_asc: 'Name: A to Z',
  popular: 'Most popular',
};
const MAX_COMPARE = 4;

function savedComparison() {
  try {
    return JSON.parse(sessionStorage.getItem('neon-compare')) || [];
  } catch {
    return [];
  }
}

const readable = (value) => value.replaceAll('_', ' ');
const field = 'mt-1 w-full rounded-lg border border-neon-border bg-white px-3 py-2 text-sm';
const button = 'cursor-pointer rounded-lg border border-neon-border bg-white px-3 py-2 text-sm font-semibold disabled:cursor-default disabled:opacity-40';

export default function ProductsPage() {
  const { openQuote } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();
  const query = params.toString();
  const [compare, setCompare] = useState(savedComparison);
const [showCompare, setShowCompare] = useState(false);

useEffect(() => {
  sessionStorage.setItem('neon-compare', JSON.stringify(compare));
}, [compare]);

const isCompared = (id) => compare.some((p) => p.id === id);
const toggleCompare = (product) =>
  setCompare((list) =>
    list.some((p) => p.id === product.id)
      ? list.filter((p) => p.id !== product.id)
      : [...list, product].slice(0, MAX_COMPARE)
  );
  const search = params.get('q') || '';
const [term, setTerm] = useState(search);

// Keep the box in step with the address bar (Back button, shared links).
useEffect(() => {
  setTerm((current) => (current.trim() === search ? current : search));
}, [search]);

// Debounce: search 350 ms after typing stops.
useEffect(() => {
  if (term.trim() === search) return undefined;
  const timer = setTimeout(() => {
    const next = new URLSearchParams(query);
    if (term.trim()) next.set('q', term.trim());
    else next.delete('q');
    next.delete('page');
    setParams(next, { replace: true });
  }, 350);
  return () => clearTimeout(timer);
}, [term, query]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    discoverProductsApi(Object.fromEntries(new URLSearchParams(query)))
      .then((res) => !cancelled && setData(res))
      .catch((err) => !cancelled && setError(err.response?.data?.message || 'Could not load products. Check that the backend is running.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Filters live in the address bar, so refresh and Back keep them.
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    if (key === 'category') next.delete('subcategory');
    setParams(next);
  }

  const page = data?.pagination.page || 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-bold">All products</h1>
      <input
  type="search"
  list="product-suggestions"
  aria-label="Search products"
  placeholder="Search by product, category, supplier or keyword"
  maxLength={100}
  className={field}
  value={term}
  onChange={(e) => setTerm(e.target.value)}
/>
<datalist id="product-suggestions">
  {data?.options.suggestions.map((item) => (
    <option key={item} value={item} />
  ))}
</datalist>

      <div className="mt-4 grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside>
          <button type="button" className={`${button} w-full lg:hidden`} aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? 'Hide filters' : 'Show filters'}
          </button>

          <div className={`${showFilters ? 'grid' : 'hidden'} mt-3 gap-3 sm:grid-cols-2 lg:mt-0 lg:grid lg:grid-cols-1`}>
            {DROPDOWNS.map(([key, label, optionKey]) => (
              <label key={key} className="text-xs font-semibold text-neon-slate">
                {label}
                <select className={field} value={(params.get(key) || '').toLowerCase()} onChange={(e) => update(key, e.target.value)}>
                  <option value="">Any</option>
                  {data?.options[optionKey].map((option) => (
                    <option key={option} value={option.toLowerCase()}>{readable(option)}</option>
                  ))}
                </select>
              </label>
            ))}

            {NUMBERS.map(([key, label]) => (
              <label key={key} className="text-xs font-semibold text-neon-slate">
                {label}
                <input
                  key={params.get(key) || ''}
                  type="number"
                  min="0"
                  className={field}
                  defaultValue={params.get(key) || ''}
                  onBlur={(e) => e.target.value !== (params.get(key) || '') && update(key, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                />
              </label>
            ))}

            <button type="button" className={button} onClick={() => { setTerm(''); setParams({}); }}>Clear all</button>
          </div>
        </aside>
        <section className="min-w-0" aria-busy={loading}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-neon-slate" role="status">
              {loading ? 'Loading products…' : !error && `${data.pagination.total} products found${search ? ` for “${search}”` : ''}`}
            </p>
            <label className="text-sm">
              Sort by{' '}
              <select className="rounded-lg border border-neon-border bg-white px-2 py-1.5" value={params.get('sort') || 'newest'} onChange={(e) => update('sort', e.target.value)}>
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          {compare.length > 0 && (
  <div className="mt-3">
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-neon-orange bg-orange-50 p-3 text-sm">
      <span className="mr-auto">{compare.length} of {MAX_COMPARE} selected</span>
      <button type="button" className={button} disabled={compare.length < 2} aria-expanded={showCompare} onClick={() => setShowCompare(!showCompare)}>
        {showCompare ? 'Hide comparison' : 'Compare products'}
      </button>
      <button type="button" className={button} onClick={() => setCompare([])}>Remove all</button>
    </div>
    {showCompare && compare.length > 1 && <CompareTable products={compare} onRemove={(id) => setCompare((list) => list.filter((p) => p.id !== id))} />}
  </div>
)}

          {data?.dataSource === 'demo_data' && (
            
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Showing demonstration data.</p>
          )}

          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {loading && (
  <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
    {[1, 2, 3, 4, 5, 6].map((n) => (
      <div key={n} className="h-96 animate-pulse rounded-2xl bg-slate-200 motion-reduce:animate-none" />
    ))}
  </div>
)}

          {!loading && !error && data.results.length === 0 && (
            <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm">
              No products match your search and filters. Try fewer words or select Clear all.
            </p>
          )}

          {!loading && !error && (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {data.results.map((product) => (
                    <div key={product.id} className="flex flex-col gap-2">
  <ProductCard
    product={product}
    onViewDetails={(item) => navigate(`/products/${item.slug}`)}
    onRequestQuote={openQuote}
    onCategoryClick={(category) => update('category', category.toLowerCase())}
  />
  <label className="flex items-center gap-2 text-sm">
    <input
      type="checkbox"
      checked={isCompared(product.id)}
      disabled={!isCompared(product.id) && compare.length >= MAX_COMPARE}
      onChange={() => toggleCompare(product)}
    />
    Add to comparison
  </label>
</div>
                ))}
              </div>
              {data.pagination.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                  <button type="button" className={button} disabled={page <= 1} onClick={() => update('page', String(page - 1))}>Previous</button>
                  Page {page} of {data.pagination.totalPages}
                  <button type="button" className={button} disabled={!data.pagination.hasMore} onClick={() => update('page', String(page + 1))}>Next</button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}