import { useEffect, useState } from 'react';
import { BarChart3, Loader2, TrendingUp } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchTrendingProductsApi } from '../services/productShowcaseService';

function TrendingProducts({ onViewDetails, onRequestQuote, onCategoryClick }) {
  const [products, setProducts] = useState([]);
  const [hasActivityData, setHasActivityData] = useState(false);
  const [windowDays, setWindowDays] = useState(30);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchTrendingProductsApi({
          page: 1,
          limit: 4,
          windowDays: 30,
        });
        if (!cancelled) {
          setProducts(res.results || []);
          setHasActivityData(Boolean(res.hasActivityData));
          setWindowDays(res.windowDays || 30);
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load trending products.'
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
  }, []);

  return (
    <section
      id="trending-products"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 06 · Windowed Momentum"
        icon={TrendingUp}
        title="Trending Products"
        description={`Products experiencing increased buyer views and enquiries over the last ${windowDays} days.`}
        badgeText={hasActivityData ? `Last ${windowDays} Days` : 'No Recent Data'}
      />

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Evaluating recent product activity...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : !hasActivityData || products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-neon-surface px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-neon-navy shadow-2xs ring-1 ring-neon-border">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-neon-navy">
            No trending activity recorded yet
          </h3>
          <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-neon-slate">
            {notice ||
              'Products are only marked as Trending when real recent view or enquiry activity is recorded within the defined time window.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              badges={['trending']}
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

export default TrendingProducts;
