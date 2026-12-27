import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Globe2,
  Loader2,
  MapPin,
  Package,
  Sparkles,
  X,
} from 'lucide-react';
import { fetchSupplierProductsApi } from '../services/marketplaceService';
import api from '../services/api';

function SupplierProfile({
  supplier,
  onClose,
  onEnquire,
  onViewProductDetails,
}) {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    if (!supplier) return;
    setInsights(null);
    let cancelled = false;
    async function loadProducts() {
      setLoadingProducts(true);
      try {
        const res = await fetchSupplierProductsApi(
          supplier.slug || supplier.id
        );
        if (!cancelled) setProducts(res.products || []);
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [supplier]);

  if (!supplier) return null;

  const isVerified =
    supplier.verificationStatus === 'verified' &&
    Boolean(supplier.verificationEvidence);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neon-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supplier-profile-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-neon-border bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close supplier profile"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-8">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neon-navy text-neon-orange">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Business
                </span>
              ) : supplier.verificationStatus === 'pending' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  Verification Pending
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-neon-muted px-2.5 py-0.5 text-[11px] font-semibold text-neon-slate">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Unverified Profile
                </span>
              )}
              {supplier.isDemoData && (
                <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  Demo Supplier
                </span>
              )}
            </div>

            <h2
              id="supplier-profile-title"
              className="mt-2 text-xl font-bold text-neon-navy"
            >
              {supplier.companyName}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neon-slate">
              <MapPin className="h-3.5 w-3.5 text-neon-orange" />
              {supplier.city
                ? `${supplier.city}, ${supplier.countryOfOperation}`
                : supplier.countryOfOperation}
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-neon-slate">
          {supplier.profileDescription}
        </p>

        {/* Supplier Insights */}
        <div className="mt-4">
          <button
            type="button"
            disabled={loadingInsights}
            onClick={async () => {
              if (insights) {
                setInsights(null);
                return;
              }
              setLoadingInsights(true);
              try {
                const res = await api.get(
                  `/ai/insights/supplier/${encodeURIComponent(
                    supplier.slug || supplier.id
                  )}`
                );
                setInsights(res.data);
              } finally {
                setLoadingInsights(false);
              }
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50/70 px-3 py-1.5 text-xs font-semibold text-neon-orange-dark hover:bg-orange-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {loadingInsights
              ? 'Loading insights...'
              : insights
                ? 'Hide Supplier Insights'
                : 'View Supplier Insights'}
          </button>

          {insights && (
            <div className="mt-2.5 space-y-2 rounded-xl border border-orange-200 bg-orange-50/50 p-3.5 text-xs text-neon-navy">
              <p className="leading-relaxed">{insights.summary}</p>
              <p className="font-semibold text-neon-slate">
                {insights.verificationNote}
              </p>
              {insights.missingInfo?.length > 0 && (
                <p className="text-[11px] text-amber-800">
                  Missing profile info: {insights.missingInfo.join(', ')}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Capabilities & Export Markets */}
        <div className="mt-5 grid gap-4 rounded-xl border border-neon-border bg-neon-surface p-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-neon-navy">
              Manufacturing Capabilities
            </p>
            <ul className="mt-2 space-y-1 text-xs text-neon-slate">
              {(supplier.manufacturingCapabilities || []).map((cap) => (
                <li key={cap}>&bull; {cap}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-neon-navy">
              Export Markets
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(supplier.exportMarkets || []).map((market) => (
                <span
                  key={market}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-neon-navy ring-1 ring-neon-border"
                >
                  <Globe2 className="h-3 w-3 text-neon-orange" />
                  {market}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Supplier's Listed Products */}
        <div className="mt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neon-navy">
            Supplied Products ({products.length})
          </h3>
          {loadingProducts ? (
            <div className="flex items-center gap-2 py-6 text-xs text-neon-slate">
              <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
              Loading supplier catalog...
            </div>
          ) : products.length === 0 ? (
            <p className="mt-2 rounded-lg bg-neon-surface p-3 text-xs text-neon-slate">
              No published products linked to this supplier yet.
            </p>
          ) : (
            <div className="mt-2.5 space-y-2">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neon-border bg-white px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <Package className="h-4 w-4 shrink-0 text-neon-orange" />
                    <div>
                      <p className="text-xs font-bold text-neon-navy">
                        {prod.productName}
                      </p>
                      <p className="text-[11px] text-neon-slate">
                        MOQ: {prod.moq} &bull; {prod.category}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewProductDetails(prod);
                    }}
                    className="cursor-pointer rounded-lg border border-neon-border px-2.5 py-1 text-[11px] font-semibold text-neon-navy hover:bg-neon-muted"
                  >
                    View Product
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-neon-border px-4 py-2 text-xs font-semibold text-neon-navy hover:bg-neon-muted"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEnquire(supplier);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-5 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
          >
            <FileText className="h-3.5 w-3.5" />
            Send Business Enquiry
          </button>
        </div>
      </div>
    </div>
  );
}

export default SupplierProfile;
