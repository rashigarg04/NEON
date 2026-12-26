import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[readyState] || 'unknown',
    readyState,
    configured: Boolean(env.mongoUri),
  };
}

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn(
      '[DB] MONGODB_URI is not set. Server will start without a MongoDB connection.'
    );
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[DB] Connection failed: ${error.message}`);
    return false;
  }
}

mongoose.connection.on('disconnected', () => {
  if (env.nodeEnv !== 'test') {
    console.warn('[DB] MongoDB disconnected.');
  }
});
