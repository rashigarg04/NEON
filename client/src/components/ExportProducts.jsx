import { useEffect, useState } from 'react';
import { Info, Loader2, Ship } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchExportProductsApi } from '../services/marketplaceService';

function ExportProducts({
  onViewDetails,
  onCategoryClick,
  onSupplierClick,
  onRequestExportEnquiry,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchExportProductsApi({
          category: selectedCategory,
          limit: 4,
        });
        if (!cancelled) {
          setProducts(res.results || []);
          setCategories(res.exportCategories || []);
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load export products.'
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
  }, [selectedCategory]);

  return (
    <section
      id="export-products"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 11 · Cross-Border Export"
        icon={Ship}
        title="Export Products"
        description="Products with export availability, packaging specifications, and documented export readiness."
        actionLabel="Request Export Enquiry"
        onAction={() => onRequestExportEnquiry()}
      />

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !selectedCategory
                ? 'bg-neon-navy text-white'
                : 'border border-neon-border bg-neon-surface text-neon-navy hover:border-neon-orange'
            }`}
          >
            All Export Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-neon-orange text-white'
                  : 'border border-neon-border bg-white text-neon-navy hover:border-neon-orange'
              }`}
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
          Loading export-ready catalog...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-neon-surface py-10 text-center text-xs text-neon-slate">
          No export-ready products match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showTradeMeta="export"
              quoteLabel="Export Enquiry"
              onViewDetails={onViewDetails}
              onRequestQuote={() => onRequestExportEnquiry(product)}
              onCategoryClick={onCategoryClick}
              onSupplierClick={onSupplierClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ExportProducts;
