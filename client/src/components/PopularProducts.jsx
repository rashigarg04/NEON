import { useEffect, useState } from 'react';
import { Flame, Info, Loader2 } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchPopularProductsApi } from '../services/productShowcaseService';

function PopularProducts({ onViewDetails, onRequestQuote, onCategoryClick }) {
  const [products, setProducts] = useState([]);
  const [popularCategories, setPopularCategories] = useState([]);
  const [hasActivityData, setHasActivityData] = useState(false);
  const [pagination, setPagination] = useState({ total: 0 });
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
        const res = await fetchPopularProductsApi({
          page: 1,
          limit: expanded ? 12 : 4,
        });
        if (!cancelled) {
          setProducts(res.results || []);
          setPopularCategories(res.popularCategories || []);
          setHasActivityData(Boolean(res.hasActivityData));
          setPagination(res.pagination || { total: 0 });
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load popular products.'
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

  const getBadges = (product) => {
    const list = [];
    if (product.enquiryCount > 0) list.push('frequently_enquired');
    else if (product.viewCount > 0) list.push('popular');
    return list;
  };

  return (
    <section
      id="popular-products"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 05 · Activity Ranked"
        icon={Flame}
        title="Popular Products"
        description="Ranked strictly from recorded viewCount and enquiryCount activity across published listings."
        badgeText={hasActivityData ? 'Live Ranking' : 'Awaiting Activity Data'}
        actionLabel={
          pagination.total > 4
            ? expanded
              ? 'Show Less'
              : 'View All Popular'
            : undefined
        }
        onAction={
          pagination.total > 4 ? () => setExpanded((prev) => !prev) : undefined
        }
      />

      {popularCategories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
            Browse Categories:
          </span>
          {popularCategories.slice(0, 5).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryClick(cat)}
              className="cursor-pointer rounded-full border border-neon-border bg-neon-surface px-3 py-1 text-xs font-medium text-neon-navy transition-colors hover:border-neon-orange hover:text-neon-orange-dark"
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {notice && !loading && (
        <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Loading popular products...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              badges={getBadges(product)}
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

export default PopularProducts;
