import { Building2, Calendar, Eye, FileText, MapPin, Package } from 'lucide-react';
import ProductBadge from './ProductBadge';
import ProductSpecifications from './ProductSpecifications';
import { formatEstimatedConversion } from '../utils/currency';

function ProductCard({
  product,
  badges = [],
  showDate = false,
  showTradeMeta = null, // 'export' | 'import' | null
  quoteLabel = 'Request Quote',
  onViewDetails,
  onRequestQuote,
  onCategoryClick,
  onSupplierClick,
  selectedCurrency,
  ratesData,
}) {
  const title = product.productName || product.name || 'Unnamed Product';
  const hasPrice =
    product.formattedPrice ||
    (product.indicativePrice !== null && product.indicativePrice !== undefined);
  const priceText = product.formattedPrice
    ? product.formattedPrice
    : hasPrice
      ? `${product.currency || 'USD'} ${Number(product.indicativePrice).toLocaleString()} (indicative)`
      : 'Quote on Request';
  const estimatedConversion = hasPrice
    ? formatEstimatedConversion({
        amount: product.indicativePrice,
        fromCurrency: product.currency || 'USD',
        targetCurrency: selectedCurrency,
        ratesData,
      })
    : null;

  const isDemo = Boolean(product.isDemoData || product.isReferenceRecord);
  const publishedDate = product.createdAt
    ? new Date(product.createdAt).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-neon-border bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      {/* Image / Consistent Placeholder */}
      <div className="relative flex h-44 items-center justify-center bg-gradient-to-br from-neon-muted to-slate-200/70">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-neon-slate">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/85 text-neon-orange shadow-2xs">
              <Package className="h-6 w-6" />
            </div>
            <span className="text-[11px] font-medium">No catalog photo yet</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex max-w-[75%] flex-wrap gap-1.5">
          {badges.map((badge) => (
            <ProductBadge key={badge} variant={badge} />
          ))}
        </div>

        {isDemo && (
          <div className="absolute right-3 top-3">
            <ProductBadge variant="demo" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          {onCategoryClick ? (
            <button
              type="button"
              onClick={() => onCategoryClick(product.category)}
              className="truncate text-left text-[11px] font-semibold text-neon-orange-dark hover:underline"
            >
              {product.category}
            </button>
          ) : (
            <span className="truncate text-[11px] font-semibold text-neon-orange-dark">
              {product.category}
            </span>
          )}
          {product.modelNumber && (
            <span className="shrink-0 rounded bg-neon-muted px-1.5 py-0.5 text-[10px] font-medium text-neon-slate">
              {product.modelNumber}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-neon-navy">
          {title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neon-slate">
          {product.description}
        </p>

        {product.recommendationReason && (
          <p className="mt-2 rounded-lg border border-orange-200 bg-orange-50/70 px-2.5 py-1.5 text-[11px] font-medium text-neon-orange-dark">
            {product.recommendationReason}
          </p>
        )}

        {/* Technical Specifications Preview */}
        {Array.isArray(product.technicalSpecifications) &&
          product.technicalSpecifications.length > 0 && (
            <div className="mt-3">
              <ProductSpecifications
                specs={product.technicalSpecifications}
                compact
              />
            </div>
          )}

        {/* Export / Import Metadata when explicitly requested */}
        {showTradeMeta === 'export' && product.exportDocumentation?.length > 0 && (
          <p className="mt-2.5 text-[11px] text-neon-slate">
            <strong className="text-neon-navy">Export Docs:</strong>{' '}
            {product.exportDocumentation.slice(0, 2).join(', ')}
          </p>
        )}
        {showTradeMeta === 'import' && product.importRequirements?.length > 0 && (
          <p className="mt-2.5 text-[11px] text-neon-slate">
            <strong className="text-neon-navy">Import Note:</strong>{' '}
            {product.importRequirements[0]}
          </p>
        )}

        {/* Origin / Supplier / Publication Date */}
        <div className="mt-3.5 space-y-1.5 border-t border-neon-border pt-3 text-xs text-neon-slate">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-neon-orange" />
            <span>
              Origin:{' '}
              <span className="font-semibold text-neon-navy">
                {product.countryOfOrigin}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {onSupplierClick && (product.supplierSlug || product.supplierId) ? (
              <button
                type="button"
                onClick={() =>
                  onSupplierClick(product.supplierSlug || product.supplierId)
                }
                className="cursor-pointer truncate text-left font-medium text-neon-navy hover:text-neon-orange-dark hover:underline"
              >
                {product.supplierName}
              </button>
            ) : (
              <span className="truncate">{product.supplierName}</span>
            )}
          </div>
          {product.supplierVerificationStatus === 'verified' && (
  <p className="font-semibold text-emerald-700">✓ Verified supplier</p>
)}
          {showDate && publishedDate && (
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Listed: {publishedDate}</span>
            </div>
          )}
        </div>

        {/* MOQ & Indicative Price */}
        <div className="mt-4 flex items-end justify-between gap-2 rounded-xl bg-neon-surface px-3 py-2.5">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neon-slate">
              MOQ
            </span>
            <span className="text-xs font-bold text-neon-navy">
              {product.moq}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neon-slate">
              {hasPrice ? 'Indicative' : 'Pricing'}
            </span>
            <span className="text-xs font-bold text-neon-navy">
              {priceText}
            </span>
            {estimatedConversion && (
              <span className="block text-[10px] font-medium text-neon-slate">
                {estimatedConversion}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-neon-border px-3 py-2 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
          </button>
          <button
            type="button"
            onClick={() => onRequestQuote(title)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neon-orange px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark"
          >
            <FileText className="h-3.5 w-3.5" />
            {quoteLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
