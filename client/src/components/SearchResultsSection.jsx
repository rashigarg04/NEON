import {
  AlertCircle,
  FileText,
  Info,
  Loader2,
  PackageOpen,
  Sparkles,
  X,
} from 'lucide-react';
import ProductCard from './ProductCard';

function SearchResultsSection({
  state,
  onClear,
  onViewDetails,
  onRequestQuote,
}) {
  const {
    hasSearched,
    loading,
    error,
    modeLabel,
    queryLabel,
    results,
    dataSource,
    notice,
    limitation,
    aiUsed,
    extracted,
    extractedKeywords,
    extractedTextPreview,
    detectedCategory,
  } = state;

  if (!hasSearched && !loading && !error) return null;

  return (
    <section
      id="search-results"
      className="scroll-mt-28 rounded-2xl border border-neon-border bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neon-border pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-neon-navy">Search Results</h2>
            {modeLabel && (
              <span className="rounded-full bg-neon-navy px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {modeLabel}
              </span>
            )}
            {dataSource === 'reference_catalog' && (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                Reference Catalog
              </span>
            )}
            {dataSource === 'mongodb' && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                MongoDB Live
              </span>
            )}
          </div>
          {queryLabel && (
            <p className="mt-1 text-xs text-neon-slate">
              Showing {loading ? '...' : results.length} result
              {results.length === 1 ? '' : 's'} for{' '}
              <span className="font-semibold text-neon-navy">
                &ldquo;{queryLabel}&rdquo;
              </span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border px-3 py-1.5 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
        >
          <X className="h-3.5 w-3.5" />
          Clear Search
        </button>
      </div>

      {/* Honest AI / Fallback / Reference Notice */}
      {(notice || limitation) && !loading && (
        <div className="mt-4 space-y-2">
          {notice && (
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <p className="leading-relaxed">
                {aiUsed === false && modeLabel === 'AI Mode' && (
                  <strong className="mr-1">Keyword Fallback Mode:</strong>
                )}
                {notice}
              </p>
            </div>
          )}
          {limitation && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="leading-relaxed">{limitation}</p>
            </div>
          )}
        </div>
      )}

      {/* Extracted Entities / Keywords (AI Mode or Document Search) */}
      {!loading &&
        (extracted ||
          (extractedKeywords && extractedKeywords.length > 0) ||
          extractedTextPreview) && (
          <div className="mt-4 rounded-xl border border-neon-border bg-neon-surface p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-neon-navy">
              <Sparkles className="h-3.5 w-3.5 text-neon-orange" />
              Extracted Search Parameters
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
              {(extracted?.category || detectedCategory) && (
                <span className="rounded-lg bg-white px-2.5 py-1 font-medium text-neon-navy ring-1 ring-neon-border">
                  Category:{' '}
                  <strong>{extracted?.category || detectedCategory}</strong>
                </span>
              )}
              {extracted?.location && (
                <span className="rounded-lg bg-white px-2.5 py-1 font-medium text-neon-navy ring-1 ring-neon-border">
                  Location: <strong>{extracted.location}</strong>
                </span>
              )}
              {extracted?.quantity && (
                <span className="rounded-lg bg-white px-2.5 py-1 font-medium text-neon-navy ring-1 ring-neon-border">
                  Qty: <strong>{extracted.quantity}</strong>
                </span>
              )}
              {(extracted?.keywords || extractedKeywords || []).map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-neon-orange-dark ring-1 ring-orange-200"
                >
                  {kw}
                </span>
              ))}
            </div>
            {extractedTextPreview && (
              <p className="mt-3 line-clamp-3 rounded-lg bg-white p-3 text-[11px] leading-relaxed text-neon-slate ring-1 ring-neon-border">
                {extractedTextPreview}
              </p>
            )}
          </div>
        )}

      {/* Body: Loading / Error / Empty / Results Grid */}
      <div className="mt-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-neon-surface py-14 text-sm text-neon-slate">
            <Loader2 className="h-6 w-6 animate-spin text-neon-orange" />
            <span>Searching global catalog...</span>
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Search Request Failed</p>
              <p className="mt-1 text-xs text-red-700">{error}</p>
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-neon-surface px-6 py-12 text-center">
            <PackageOpen className="h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-sm font-bold text-neon-navy">
              No matching products found
            </h3>
            <p className="mt-1 max-w-md text-xs text-neon-slate">
              Try broadening your search keywords, switching categories, or
              submitting a custom RFQ so suppliers can quote your exact
              specifications.
            </p>
            <button
              type="button"
              onClick={() => onRequestQuote(queryLabel)}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white hover:bg-neon-orange-dark"
            >
              <FileText className="h-3.5 w-3.5" />
              Request a Custom Quote
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={onViewDetails}
                onRequestQuote={onRequestQuote}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SearchResultsSection;
