import { useEffect, useState } from 'react';
import { Award, Info, Loader2 } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchFeaturedProductsApi } from '../services/productShowcaseService';

function FeaturedProducts({ onViewDetails, onRequestQuote, onCategoryClick }) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, hasMore: false });
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchFeaturedProductsApi({
          page: 1,
          limit: expanded ? 12 : 4,
        });
        if (!cancelled) {
          setProducts(res.results || []);
          setPagination(res.pagination || { total: 0, hasMore: false });
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load featured products.'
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
  }, [expanded]);

  return (
    <section
      id="featured-products"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 04 · Curated Showcase"
        icon={Award}
        title="Featured Products"
        description="Published B2B export listings highlighted for specification completeness and direct RFQ readiness."
        badgeText={pagination.total ? `${pagination.total} listings` : undefined}
        actionLabel={
          pagination.total > 4
            ? expanded
              ? 'Show Less'
              : 'View All Featured'
            : undefined
        }
        onAction={
          pagination.total > 4 ? () => setExpanded((prev) => !prev) : undefined
        }
      />

      {notice && !loading && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Loading featured products...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-neon-surface py-10 text-center text-xs text-neon-slate">
          No featured products are currently published.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              badges={product.featured ? ['featured'] : []}
              onViewDetails={onViewDetails}
              onRequestQuote={onRequestQuote}
              onCategoryClick={onCategoryClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default FeaturedProducts;
