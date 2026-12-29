import { Bookmark, Clock, FileText, Trash2 } from 'lucide-react';

function BuyerDiscoveryLists({
  wishlist = [],
  recentlyViewed = [],
  onViewProduct,
  onRemoveWishlist,
  onEnquireProduct,
  onClearRecent,
}) {
  return (
    <section
      id="buyer-saved-lists"
      className="scroll-mt-28 grid gap-6 lg:grid-cols-2"
    >
      {/* Section 27: Product Wishlist */}
      <div className="rounded-2xl border border-neon-border bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-neon-orange" />
            <div>
              <h2 className="text-base font-bold text-neon-navy">
                Product Wishlist
              </h2>
              <p className="text-xs text-neon-slate">
                Save products to compare and submit sourcing enquiries later.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-neon-muted px-2.5 py-0.5 text-xs font-semibold text-neon-navy">
            {wishlist.length} saved
          </span>
        </div>

        {wishlist.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-neon-border bg-neon-surface px-4 py-6 text-center text-xs text-neon-slate">
            No saved products yet. Open any product&apos;s details and click{' '}
            <strong>Save to Wishlist</strong>.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neon-border">
            {wishlist.map((item) => (
              <li
                key={item.slug || item.id || item.productName}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onViewProduct(item)}
                    className="cursor-pointer truncate text-left text-xs font-bold text-neon-navy hover:text-neon-orange-dark"
                  >
                    {item.productName}
                  </button>
                  <p className="truncate text-[11px] text-neon-slate">
                    {item.category}
                    {item.countryOfOrigin ? ` · ${item.countryOfOrigin}` : ''}
                    {item.minimumOrderQuantity
                      ? ` · MOQ ${item.minimumOrderQuantity} ${item.minimumOrderUnit}`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEnquireProduct(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-neon-orange px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-neon-orange-dark"
                  >
                    <FileText className="h-3 w-3" />
                    Enquire
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWishlist(item)}
                    aria-label={`Remove ${item.productName} from wishlist`}
                    className="cursor-pointer rounded-lg border border-neon-border p-1.5 text-neon-slate hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Section 28: Recently Viewed Products */}
      <div className="rounded-2xl border border-neon-border bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-neon-orange" />
            <div>
              <h2 className="text-base font-bold text-neon-navy">
                Recently Viewed Products
              </h2>
              <p className="text-xs text-neon-slate">
                Products you explored during this sourcing session.
              </p>
            </div>
          </div>
          {recentlyViewed.length > 0 && (
            <button
              type="button"
              onClick={onClearRecent}
              className="cursor-pointer text-xs font-semibold text-neon-slate hover:text-neon-orange-dark"
            >
              Clear history
            </button>
          )}
        </div>

        {recentlyViewed.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-neon-border bg-neon-surface px-4 py-6 text-center text-xs text-neon-slate">
            Products you inspect via <strong>View Details</strong> will appear
            here automatically.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neon-border">
            {recentlyViewed.map((item) => (
              <li
                key={item.slug || item.id || item.productName}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onViewProduct(item)}
                    className="cursor-pointer truncate text-left text-xs font-bold text-neon-navy hover:text-neon-orange-dark"
                  >
                    {item.productName}
                  </button>
                  <p className="truncate text-[11px] text-neon-slate">
                    {item.category}
                    {item.supplierName ? ` · ${item.supplierName}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewProduct(item)}
                  className="cursor-pointer rounded-lg border border-neon-border px-3 py-1.5 text-[11px] font-semibold text-neon-navy hover:bg-neon-muted"
                >
                  View Details
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default BuyerDiscoveryLists;
