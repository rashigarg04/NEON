import { env } from '../config/env.js';
import { getDatabaseStatus } from '../config/db.js';

export function getHealthStatus(_req, res) {
  const database = getDatabaseStatus();

  res.status(200).json({
    success: true,
    service: 'NEON Marketplace API',
    status: 'ok',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database,
  });
}
