import { useEffect, useState } from 'react';
import {
  Bookmark,
  Box,
  Building2,
  Calendar,
  FileText,
  MapPin,
  Package,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import ProductBadge from './ProductBadge';
import ProductSpecifications from './ProductSpecifications';
import api from '../services/api';

const AVAILABILITY_LABELS = {
  in_stock: 'In Stock',
  made_to_order: 'Made to Order',
  limited_stock: 'Limited Stock',
  on_request: 'On Request',
};

function ProductDetailModal({
  product,
  onClose,
  onRequestQuote,
  isWishlisted = false,
  onToggleWishlist,
}) {
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    setInsights(null);
  }, [product?.id, product?.slug]);

  if (!product) return null;

  const title = product.productName || product.name || 'Unnamed Product';
  const hasPrice =
    product.formattedPrice ||
    (product.indicativePrice !== null && product.indicativePrice !== undefined);
  const priceText = product.formattedPrice
    ? product.formattedPrice
    : hasPrice
      ? `${product.currency || 'USD'} ${Number(product.indicativePrice).toLocaleString()} (indicative)`
      : 'Quote on Request';
  const isDemo = Boolean(product.isDemoData || product.isReferenceRecord);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neon-navy/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-neon-border bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center gap-2 pr-8">
          <span className="rounded-full bg-neon-navy px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {product.category}
          </span>
          {product.subcategory && (
            <span className="rounded-full bg-neon-muted px-2.5 py-0.5 text-[11px] font-semibold text-neon-navy">
              {product.subcategory}
            </span>
          )}
          {isDemo && <ProductBadge variant="demo" label="Demonstration Data" />}
        </div>

        <h2
          id="product-detail-title"
          className="mt-3 pr-8 text-xl font-bold text-neon-navy"
        >
          {title}
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-neon-slate">
          {product.description}
        </p>

        {/* Product Insights */}
        <div className="mt-3">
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
                  `/ai/insights/product/${encodeURIComponent(
                    product.slug || product.id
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
                ? 'Hide Product Insights'
                : 'View Product Insights'}
          </button>

          {insights && (
            <div className="mt-2.5 space-y-1.5 rounded-xl border border-orange-200 bg-orange-50/50 p-3.5 text-xs text-neon-navy">
              <p className="leading-relaxed">{insights.summary}</p>
              {insights.missingInfo?.length > 0 && (
                <p className="text-[11px] text-amber-800">
                  Missing details: {insights.missingInfo.join(', ')}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Core Metadata */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-neon-border bg-neon-surface p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-xs text-neon-slate">
            <MapPin className="h-4 w-4 shrink-0 text-neon-orange" />
            <span>
              Origin:{' '}
              <strong className="text-neon-navy">
                {product.countryOfOrigin}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neon-slate">
            <Package className="h-4 w-4 shrink-0 text-neon-orange" />
            <span>
              MOQ: <strong className="text-neon-navy">{product.moq}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neon-slate">
            <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{product.supplierName}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neon-slate">
            <Tag className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Price: <strong className="text-neon-navy">{priceText}</strong>
            </span>
          </div>
          {product.hsCode && (
            <div className="flex items-center gap-2 text-xs text-neon-slate">
              <Tag className="h-4 w-4 shrink-0 text-neon-orange" />
              <span>
                HS Code: <strong className="text-neon-navy">{product.hsCode}</strong>
              </span>
            </div>
          )}
          {product.packagingInformation && (
            <div className="flex items-start gap-2 text-xs text-neon-slate sm:col-span-2">
              <Box className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>
                Packaging:{' '}
                <strong className="font-medium text-neon-navy">
                  {product.packagingInformation}
                </strong>
              </span>
            </div>
          )}
          {product.availabilityStatus && (
            <div className="flex items-center gap-2 text-xs text-neon-slate">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <span>
                Availability:{' '}
                <strong className="text-neon-navy">
                  {AVAILABILITY_LABELS[product.availabilityStatus] ||
                    product.availabilityStatus}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Technical Specifications */}
        {Array.isArray(product.technicalSpecifications) &&
          product.technicalSpecifications.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-neon-navy">
                Technical Specifications
              </h3>
              <ProductSpecifications specs={product.technicalSpecifications} />
            </div>
          )}

        {isDemo && (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            Pricing shown above is indicative only and does not represent a
            confirmed quotation. Request a formal RFQ for verified pricing,
            shipping, and supplier details.
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(product)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                isWishlisted
                  ? 'border-neon-orange bg-orange-50 text-neon-orange-dark'
                  : 'border-neon-border text-neon-navy hover:bg-neon-muted'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>
          )}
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
              onRequestQuote(title);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-5 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
          >
            <FileText className="h-3.5 w-3.5" />
            Request Quote
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailModal;
