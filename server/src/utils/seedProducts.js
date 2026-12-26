import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { seedProducts } from '../services/productSeedService.js';

async function runSeed() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error('[SEED] Cannot seed products without an active MongoDB connection.');
    process.exit(1);
  }

  try {
    await seedProducts();
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(`[SEED] Failed: ${error.message}`);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runSeed();
