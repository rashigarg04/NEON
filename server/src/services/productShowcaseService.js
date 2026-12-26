import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { DEMO_PRODUCTS_DATA } from '../data/productsData.js';
import {
  isDbConnected,
  loadPublishedProducts,
  NEW_ARRIVAL_WINDOW_DAYS,
  normalizeProduct,
  paginate,
  parsePagination,
} from '../utils/productNormalizer.js';

const TRENDING_WINDOW_DAYS = 30;

export async function getFeaturedProducts(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();
  const category = String(query.category || '').trim().toLowerCase();

  let filtered = items.filter((p) => p.featured && p.approvedForPublication);
  if (category) {
    filtered = filtered.filter((p) =>
      p.category.toLowerCase().includes(category)
    );
  }

  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    dataSource,
    notice:
      dataSource === 'demo_data'
        ? 'Displaying demonstration product records (MongoDB not connected). Pricing is indicative only and suppliers are unverified demo entries.'
        : null,
    ...paginate(filtered, paginationParams),
  };
}

export async function getPopularProducts(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();
  const category = String(query.category || '').trim().toLowerCase();

  let filtered = [...items];
  if (category) {
    filtered = filtered.filter((p) =>
      p.category.toLowerCase().includes(category)
    );
  }

  const hasActivityData = filtered.some(
    (p) => p.viewCount > 0 || p.enquiryCount > 0
  );

  filtered.sort((a, b) => {
    if (b.activityScore !== a.activityScore) {
      return b.activityScore - a.activityScore;
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const popularCategories = [
    ...new Set(filtered.slice(0, 8).map((p) => p.category)),
  ];

  return {
    dataSource,
    hasActivityData,
    rankingLogic: 'activityScore = viewCount + (enquiryCount * 5)',
    popularCategories,
    notice: !hasActivityData
      ? 'No live view or enquiry activity recorded yet (viewCount & enquiryCount are 0). Popularity badges are hidden until real activity exists.'
      : null,
    ...paginate(filtered, paginationParams),
  };
}

export async function getTrendingProducts(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const windowDays = Math.min(
    Math.max(Number(query.windowDays) || TRENDING_WINDOW_DAYS, 1),
    90
  );
  const { items, dataSource } = await loadPublishedProducts();

  const cutoffMs = Date.now() - windowDays * 24 * 60 * 60 * 1000;
  const recentWithActivity = items.filter(
    (p) =>
      p.recentActivityCount > 0 &&
      new Date(p.updatedAt).getTime() >= cutoffMs
  );

  const hasActivityData = recentWithActivity.length > 0;

  if (!hasActivityData) {
    return {
      dataSource,
      hasActivityData: false,
      windowDays,
      trendingLogic: `recentActivityCount > 0 within last ${windowDays} days`,
      results: [],
      pagination: {
        page: 1,
        limit: paginationParams.limit,
        total: 0,
        totalPages: 1,
        hasMore: false,
      },
      notice: `Historical activity within the last ${windowDays} days is not yet available. Rather than inventing trending labels, this section displays a fallback state until real buyer interactions occur.`,
    };
  }

  recentWithActivity.sort(
    (a, b) => b.recentActivityCount - a.recentActivityCount
  );

  return {
    dataSource,
    hasActivityData: true,
    windowDays,
    trendingLogic: `recentActivityCount > 0 within last ${windowDays} days`,
    notice: null,
    ...paginate(recentWithActivity, paginationParams),
  };
}

export async function getNewArrivals(query = {}) {
  const paginationParams = parsePagination(query, 4);
  const { items, dataSource } = await loadPublishedProducts();
  const category = String(query.category || '').trim().toLowerCase();

  let filtered = [...items];
  if (category) {
    filtered = filtered.filter((p) =>
      p.category.toLowerCase().includes(category)
    );
  }

  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    dataSource,
    newWindowDays: NEW_ARRIVAL_WINDOW_DAYS,
    sortingLogic: 'createdAt DESC (newest published first)',
    notice:
      dataSource === 'demo_data'
        ? 'Displaying demonstration product publication dates. "New" badges are applied strictly to items published within the last 14 days.'
        : null,
    ...paginate(filtered, paginationParams),
  };
}

export async function getProductById(idOrSlug) {
  const key = String(idOrSlug || '').trim();
  if (!key) return null;

  if (isDbConnected()) {
    let doc = null;
    if (mongoose.Types.ObjectId.isValid(key)) {
      doc = await Product.findOneAndUpdate(
        { _id: key, approvedForPublication: true },
        { $inc: { viewCount: 1, recentActivityCount: 1 } },
        { new: true }
      ).lean();
    }
    if (!doc) {
      doc = await Product.findOneAndUpdate(
        { slug: key.toLowerCase(), approvedForPublication: true },
        { $inc: { viewCount: 1, recentActivityCount: 1 } },
        { new: true }
      ).lean();
    }
    if (doc) {
      return {
        product: normalizeProduct(doc),
        dataSource: 'mongodb',
      };
    }
  }

  const found = DEMO_PRODUCTS_DATA.find(
    (p) => p.slug === key.toLowerCase() && p.approvedForPublication
  );
  if (!found) return null;

  return {
    product: normalizeProduct(found),
    dataSource: 'demo_data',
  };
}
