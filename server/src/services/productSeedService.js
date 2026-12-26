import Product from '../models/Product.js';
import { DEMO_PRODUCTS_DATA } from '../data/productsData.js';

/**
 * Idempotently seeds demonstration products keyed by unique `slug`.
 * Uses `$setOnInsert` so repeated restarts never duplicate records or reset
 * live activity counters (`viewCount`, `enquiryCount`, `recentActivityCount`).
 */
export async function seedProducts() {
  const operations = DEMO_PRODUCTS_DATA.map((item) => ({
    updateOne: {
      filter: { slug: item.slug },
      update: { $setOnInsert: item },
      upsert: true,
    },
  }));

  const result = await Product.bulkWrite(operations, { ordered: false });
  const inserted = result.upsertedCount || 0;
  const existing = DEMO_PRODUCTS_DATA.length - inserted;

  console.log(
    `[SEED] Demo products verified: ${inserted} inserted, ${existing} already present (total: ${DEMO_PRODUCTS_DATA.length}).`
  );

  return {
    inserted,
    existing,
    total: DEMO_PRODUCTS_DATA.length,
  };
}
