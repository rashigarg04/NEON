import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || '',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  // Optional Phase 3 AI & vision provider configuration (kept server-side only)
  aiProvider: process.env.AI_PROVIDER || '',
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || '',
  imageRecognitionApiKey: process.env.IMAGE_RECOGNITION_API_KEY || '',

  // Safe upload limits
  maxImageSizeMb: Number(process.env.MAX_IMAGE_SIZE_MB) || 5,
  maxDocumentSizeMb: Number(process.env.MAX_DOCUMENT_SIZE_MB) || 10,
};
