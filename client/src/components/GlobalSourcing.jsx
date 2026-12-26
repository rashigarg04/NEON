import { useEffect, useState } from 'react';
import { FileText, Globe2, Loader2 } from 'lucide-react';
import ProductSectionHeader from './ProductSectionHeader';
import CountrySelector from './CountrySelector';
import ProductCard from './ProductCard';
import { fetchProductsByCountryApi } from '../services/marketplaceService';

function GlobalSourcing({
  onViewDetails,
  onRequestQuote,
  onCategoryClick,
  onSupplierClick,
  onOpenSourcingEnquiry,
}) {
  const [selectedCountry, setSelectedCountry] = useState('');
  const [countries, setCountries] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProductsByCountryApi({
          country: selectedCountry,
          limit: 8,
        });
        if (!cancelled) {
          setCountries(res.availableCountries || []);
          setProducts(res.results || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              'Unable to load global sourcing products.'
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
  }, [selectedCountry]);

  return (
    <section
      id="global-sourcing"
      className="scroll-mt-28 space-y-5 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      <ProductSectionHeader
        eyebrow="Section 10 · Worldwide Sourcing"
        icon={Globe2}
        title="Worldwide Product Sourcing"
        description="Browse published B2B products by country of origin and connect directly for international sourcing enquiries."
        badgeText={selectedCountry || `${countries.length} Origins`}
        actionLabel="Sourcing Enquiry"
        onAction={() => onOpenSourcingEnquiry(selectedCountry)}
      />

      <CountrySelector
        countries={countries}
        selectedCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
      />

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-neon-slate">
          <Loader2 className="h-5 w-5 animate-spin text-neon-orange" />
          Filtering products by origin...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-neon-surface px-6 py-10 text-center">
          <p className="text-xs font-semibold text-neon-navy">
            No listed products found for {selectedCountry || 'this selection'}.
          </p>
          <button
            type="button"
            onClick={() => onOpenSourcingEnquiry(selectedCountry)}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
          >
            <FileText className="h-3.5 w-3.5" />
            Submit Sourcing Enquiry
          </button>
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

export default GlobalSourcing;
