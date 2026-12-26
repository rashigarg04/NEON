import { useEffect, useState } from 'react';
import { Info, Loader2, Sparkles } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchRecommendedProductsApi } from '../services/marketplaceService';

function RecommendedProducts({
  contextProduct = null,
  activeCategory = '',
  onViewDetails,
  onRequestQuote,
  onCategoryClick,
  onSupplierClick,
}) {
  const [products, setProducts] = useState([]);
  const [mode, setMode] = useState('category_discovery');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      let history = '';
      try {
        const stored = JSON.parse(
          window.localStorage.getItem('neon_recent_searches') || '[]'
        );
        if (Array.isArray(stored) && stored.length > 0) {
          history = stored.slice(0, 4).join(',');
        }
      } catch {
        // Ignore storage read failures
      }

      try {
        const res = await fetchRecommendedProductsApi({
          productId: contextProduct?.slug || contextProduct?.id || '',
          category: contextProduct?.category || activeCategory || '',
          subcategory: contextProduct?.subcategory || '',
          keywords: (contextProduct?.keywords || []).slice(0, 4).join(','),
          history,
          limit: 4,
        });

        if (!cancelled) {
          setProducts(res.results || []);
          setMode(res.recommendationMode || 'category_discovery');
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load recommended products.'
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
  }, [contextProduct, activeCategory]);

  const modeLabel =
    mode === 'history_and_context'
      ? 'Based on Your Search History & Category'
      : mode === 'category_and_similarity'
        ? 'Related & Similar Specifications'
        : 'Category Discovery';

  return (
    <section
      id="recommended-products"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 08 · Smart Recommendations"
        icon={Sparkles}
        title="Recommended Products"
        description={
          contextProduct
            ? `Similar products related to "${contextProduct.productName || contextProduct.name}" (excluding the current item).`
            : 'Category, specification, and search-history-based product recommendations.'
        }
        badgeText={modeLabel}
      />

      {notice && !loading && (
        <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Computing recommendations...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-neon-surface py-10 text-center text-xs text-neon-slate">
          No related product recommendations found.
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

export default RecommendedProducts;
