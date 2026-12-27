import { Router } from 'express';
import { env } from '../config/env.js';
import { isAiConfigured } from '../services/aiGatewayService.js';
import { runMarketplaceAssistant } from '../services/aiAssistantService.js';
import {
  generateEnquiryDraft,
  generateProductDescriptionDraft,
} from '../services/aiWritingService.js';
import {
  getProductInsights,
  getSupplierInsights,
} from '../services/aiInsightsService.js';
import { aiRateLimit } from '../middleware/aiRateLimit.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(aiRateLimit);

router.get('/status', (_req, res) => {
  res.json({
    success: true,
    configured: isAiConfigured(),
    provider: isAiConfigured() ? env.aiProvider : null,
  });
});

router.post('/assistant', async (req, res, next) => {
  try {
    const message =
      typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a question between 1 and 500 characters.',
      });
    }

    const result = await runMarketplaceAssistant(message);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
});

router.post(
  '/generate-description',
  requireAuth,
  requireRole('supplier'),
  async (req, res, next) => {
    try {
      const productName =
        typeof req.body?.productName === 'string'
          ? req.body.productName.trim()
          : '';
      if (!productName) {
        return res.status(400).json({
          success: false,
          message: 'Enter a product name before generating a description.',
        });
      }

      const result = await generateProductDescriptionDraft(req.body || {});
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  '/enquiry-assist',
  requireAuth,
  requireRole('buyer', 'supplier'),
  async (req, res, next) => {
    try {
      const mode =
        req.user.role === 'supplier' ? 'reply' : req.body?.mode || 'enquiry';
      const result = await generateEnquiryDraft({
        ...(req.body || {}),
        mode,
      });
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      return next(error);
    }
  }
);

router.get('/insights/supplier/:id', async (req, res, next) => {
  try {
    const insights = await getSupplierInsights(req.params.id);
    if (!insights) {
      return res
        .status(404)
        .json({ success: false, message: 'Supplier not found.' });
    }
    return res.status(200).json({ success: true, ...insights });
  } catch (error) {
    return next(error);
  }
});

router.get('/insights/product/:id', async (req, res, next) => {
  try {
    const insights = await getProductInsights(req.params.id);
    if (!insights) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found.' });
    }
    return res.status(200).json({ success: true, ...insights });
  } catch (error) {
    return next(error);
  }
});

export default router;
