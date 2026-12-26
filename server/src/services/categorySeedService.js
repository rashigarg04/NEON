import Category from '../models/Category.js';
import { CATEGORIES_DATA } from '../data/categoriesData.js';

/**
 * Idempotently seeds all 16 mandatory NEON categories using unique `slug` keys.
 * Uses `bulkWrite` with `upsert: true` and `$setOnInsert` so repeated server
 * restarts never create duplicate records or overwrite admin-edited documents.
 */
export async function seedCategories() {
  const operations = CATEGORIES_DATA.map((cat) => ({
    updateOne: {
      filter: { slug: cat.slug },
      update: { $setOnInsert: cat },
      upsert: true,
    },
  }));

  const result = await Category.bulkWrite(operations, { ordered: false });
  const inserted = result.upsertedCount || 0;
  const existing = CATEGORIES_DATA.length - inserted;

  console.log(
    `[SEED] Categories verified: ${inserted} inserted, ${existing} already present (total mandatory: ${CATEGORIES_DATA.length}).`
  );

  return {
    inserted,
    existing,
    total: CATEGORIES_DATA.length,
  };
}
