import { useEffect, useState } from 'react';
import { Globe, Info, Loader2 } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import ProductCard from './ProductCard';
import { fetchImportProductsApi } from '../services/marketplaceService';

function ImportProducts({
  onViewDetails,
  onCategoryClick,
  onSupplierClick,
  onRequestImportEnquiry,
}) {
  const [products, setProducts] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchImportProductsApi({
          destination: selectedDestination,
          limit: 4,
        });
        if (!cancelled) {
          setProducts(res.results || []);
          setDestinations(res.availableDestinations || []);
          setNotice(res.notice || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load import sourcing catalog.'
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
  }, [selectedDestination]);

  return (
    <section
      id="import-products"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 12 · Destination Sourcing"
        icon={Globe}
        title="Import Products"
        description="Filter international products by destination market, review import requirements metadata, and submit an import sourcing enquiry."
        actionLabel="Import Enquiry"
        onAction={() => onRequestImportEnquiry(null, selectedDestination)}
      />

      {/* Destination Market Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-semibold text-neon-navy">
          Destination Market:
        </label>
        <select
          aria-label="Select destination market"
          value={selectedDestination}
          onChange={(e) => setSelectedDestination(e.target.value)}
          className="cursor-pointer rounded-lg border border-neon-border bg-neon-surface px-3 py-1.5 text-xs font-semibold text-neon-navy outline-none focus:border-neon-orange"
        >
          <option value="">All Destination Markets</option>
          {destinations.map((dest) => (
            <option key={dest} value={dest}>
              {dest}
            </option>
          ))}
        </select>
      </div>

      {notice && !loading && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Loading import sourcing listings...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-neon-surface py-10 text-center text-xs text-neon-slate">
          No import listings found for the selected destination market.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showTradeMeta="import"
              quoteLabel="Import Enquiry"
              onViewDetails={onViewDetails}
              onRequestQuote={() =>
                onRequestImportEnquiry(product, selectedDestination)
              }
              onCategoryClick={onCategoryClick}
              onSupplierClick={onSupplierClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ImportProducts;
