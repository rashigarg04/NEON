import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchCollectionProductsApi } from '../services/marketplaceService';

function ProductCollection({
  id,
  collectionKey,
  eyebrow,
  icon,
  title,
  description,
  emptyMessage,
  complianceNote,
  onViewDetails,
  onRequestQuote,
  onCategoryClick,
  onSupplierClick,
}) {
  const [products, setProducts] = useState([]);
  const [filterGroups, setFilterGroups] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchCollectionProductsApi(collectionKey, {
          subcategory: selectedFilter,
          limit: 4,
        });
        if (!cancelled) {
          setProducts(res.results || []);
          if (Array.isArray(res.filterGroups)) {
            setFilterGroups(res.filterGroups);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              `Unable to load ${title}.`
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [collectionKey, selectedFilter, title]);

  return (
    <section
      id={id}
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow={eyebrow}
        icon={icon}
        title={title}
        description={description}
        badgeText={products.length ? `${products.length} items` : undefined}
      />

      {filterGroups.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filterGroups.map((group) => {
            const active = selectedFilter === group.value;
            return (
              <button
                key={group.label}
                type="button"
                onClick={() => setSelectedFilter(group.value)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-neon-navy text-white'
                    : 'border border-neon-border bg-neon-surface text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>
      )}

      {complianceNote && (
        <p className="rounded-xl border border-neon-border bg-neon-surface px-4 py-2.5 text-xs text-neon-slate">
          {complianceNote}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Loading {title.toLowerCase()}...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-neon-surface px-6 py-10 text-center text-xs text-neon-slate">
          {emptyMessage ||
            'No published products match the selected filter in this collection.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={onViewDetails}
              onRequestQuote={onRequestQuote}
              onCategoryClick={onCategoryClick}
              onSupplierClick={onSupplierClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ProductCollection;
