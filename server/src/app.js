import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import {
  apiRateLimiter,
  sanitizeInput,
  securityHeaders,
} from './middleware/security.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);

const allowedOrigins = String(env.clientUrl || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeInput);

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'NEON B2B Export-Import Marketplace API is running.',
    healthCheck: '/api/health',
  });
});

app.use('/api', apiRateLimiter, apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
