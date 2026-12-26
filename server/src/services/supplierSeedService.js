import Supplier from '../models/Supplier.js';
import { DEMO_SUPPLIERS_DATA } from '../data/suppliersData.js';

/**
 * Idempotently seeds demonstration suppliers keyed by unique `slug`.
 */
export async function seedSuppliers() {
  const operations = DEMO_SUPPLIERS_DATA.map((item) => ({
    updateOne: {
      filter: { slug: item.slug },
      update: { $setOnInsert: item },
      upsert: true,
    },
  }));

  const result = await Supplier.bulkWrite(operations, { ordered: false });
  const inserted = result.upsertedCount || 0;
  const existing = DEMO_SUPPLIERS_DATA.length - inserted;

  console.log(
    `[SEED] Demo suppliers verified: ${inserted} inserted, ${existing} already present (total: ${DEMO_SUPPLIERS_DATA.length}).`
  );

  return {
    inserted,
    existing,
    total: DEMO_SUPPLIERS_DATA.length,
  };
}
