import {
  getSuggestions,
  searchProducts,
} from '../services/productSearchService.js';
import { runAiProductSearch } from '../services/aiSearchService.js';
import { processImageSearch } from '../services/imageSearchService.js';
import { processDocumentSearch } from '../services/documentSearchService.js';

export async function searchProductsController(req, res, next) {
  try {
    const { q = '', category = '', location = '', hsCode = '', limit = 20 } = req.query;
    const payload = await searchProducts({ q, category, location, hsCode, limit });

    res.status(200).json({
      success: true,
      query: String(q).trim(),
      category: String(category).trim(),
      ...payload,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSuggestionsController(req, res, next) {
  try {
    const { q = '', category = '' } = req.query;
    const payload = await getSuggestions({ q, category });

    res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    next(error);
  }
}

export async function aiSearchController(req, res, next) {
  try {
    const query = String(req.body?.query || '').trim();
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a natural-language sourcing query.',
      });
    }

    const payload = await runAiProductSearch(query);

    return res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
}

export async function imageSearchController(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file (JPEG, PNG, WEBP, or GIF).',
      });
    }

    const payload = await processImageSearch(req.file);

    return res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
}

export async function documentSearchController(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a document file (PDF, DOCX, or TXT).',
      });
    }

    const payload = await processDocumentSearch(req.file);

    return res.status(200).json({
      success: true,
      ...payload,
    });
  } catch (error) {
    return next(error);
  }
}
