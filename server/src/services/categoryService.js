import mongoose from 'mongoose';
import Category from '../models/Category.js';
import { CATEGORIES_DATA } from '../data/categoriesData.js';

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export async function listCategories() {
  if (isDbConnected()) {
    const docs = await Category.find({ isActive: true })
      .sort({ name: 1 })
      .lean();
    if (docs.length > 0) {
      return {
        categories: docs,
        total: docs.length,
        dataSource: 'mongodb',
      };
    }
  }

  return {
    categories: CATEGORIES_DATA.filter((c) => c.isActive),
    total: CATEGORIES_DATA.length,
    dataSource: 'reference_data',
  };
}

export async function getCategoryBySlug(slug) {
  const normalizedSlug = String(slug || '').trim().toLowerCase();

  if (isDbConnected()) {
    const doc = await Category.findOne({
      slug: normalizedSlug,
      isActive: true,
    }).lean();
    if (doc) {
      return { category: doc, dataSource: 'mongodb' };
    }
  }

  const found = CATEGORIES_DATA.find(
    (c) => c.slug === normalizedSlug && c.isActive
  );
  return found ? { category: found, dataSource: 'reference_data' } : null;
}

export async function getSubcategoriesBySlug(slug) {
  const result = await getCategoryBySlug(slug);
  if (!result) return null;

  return {
    category: {
      name: result.category.name,
      slug: result.category.slug,
    },
    subcategories: result.category.subcategories || [],
    total: (result.category.subcategories || []).length,
    dataSource: result.dataSource,
  };
}
