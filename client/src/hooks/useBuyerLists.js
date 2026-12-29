import { useCallback, useState } from 'react';

const WISHLIST_KEY = 'neon_wishlist';
const RECENT_KEY = 'neon_recently_viewed';

function readList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key, items) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage write errors
  }
}

function toSummary(product) {
  if (!product) return null;
  const key = product.slug || product.id || product._id || product.productName || product.name;
  if (!key) return null;
  return {
    id: product.id || product._id || '',
    slug: product.slug || '',
    productName: product.productName || product.name || 'Unnamed Product',
    category: product.category || 'General Trade',
    countryOfOrigin: product.countryOfOrigin || '',
    supplierName: product.supplierName || '',
    supplierId: product.supplierId || '',
    minimumOrderQuantity: product.minimumOrderQuantity || null,
    minimumOrderUnit: product.minimumOrderUnit || 'Units',
    image:
      (Array.isArray(product.images) && product.images[0]) ||
      product.image ||
      '',
  };
}

export default function useBuyerLists() {
  const [wishlist, setWishlist] = useState(() => readList(WISHLIST_KEY));
  const [recentlyViewed, setRecentlyViewed] = useState(() => readList(RECENT_KEY));

  const getKey = (p) => p?.slug || p?.id || p?._id || p?.productName || p?.name;

  const isWishlisted = useCallback(
    (product) => {
      const k = getKey(product);
      return Boolean(k && wishlist.some((item) => getKey(item) === k));
    },
    [wishlist]
  );

  const toggleWishlist = useCallback((product) => {
    const summary = toSummary(product);
    if (!summary) return;
    const k = getKey(summary);
    setWishlist((prev) => {
      const exists = prev.some((item) => getKey(item) === k);
      const next = exists
        ? prev.filter((item) => getKey(item) !== k)
        : [summary, ...prev].slice(0, 12);
      writeList(WISHLIST_KEY, next);
      return next;
    });
  }, []);

  const recordRecentlyViewed = useCallback((product) => {
    const summary = toSummary(product);
    if (!summary) return;
    const k = getKey(summary);
    setRecentlyViewed((prev) => {
      const next = [summary, ...prev.filter((item) => getKey(item) !== k)].slice(0, 8);
      writeList(RECENT_KEY, next);
      return next;
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    writeList(RECENT_KEY, []);
  }, []);

  return {
    wishlist,
    recentlyViewed,
    isWishlisted,
    toggleWishlist,
    recordRecentlyViewed,
    clearRecentlyViewed,
  };
}
