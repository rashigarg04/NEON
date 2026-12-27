import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedCategories } from './services/categorySeedService.js';
import { seedProducts } from './services/productSeedService.js';
import { seedSuppliers } from './services/supplierSeedService.js';
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function startServer() {
  const dbConnected = await connectDatabase();
  if (dbConnected) {
    try {
      await seedCategories();
      await seedSuppliers();
      await seedProducts();
    } catch (error) {
      console.error(`[SEED] Seeding skipped: ${error.message}`);
    }
  }

  const server = app.listen(env.port, () => {
    console.log(
      `[SERVER] NEON API running in ${env.nodeEnv} mode on http://localhost:${env.port}`
    );
    console.log(
      `[SERVER] Health check available at http://localhost:${env.port}/api/health`
    );
  });

  const shutdown = (signal) => {
    console.log(`[SERVER] ${signal} received. Closing HTTP server...`);
    server.close(() => {
      console.log('[SERVER] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
