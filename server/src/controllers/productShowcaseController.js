import {
  getFeaturedProducts,
  getNewArrivals,
  getPopularProducts,
  getProductById,
  getTrendingProducts,
} from '../services/productShowcaseService.js';
import {
  getExportProducts,
  getImportProducts,
  getProductsByCountry,
  getRecommendedProducts,
  getVerticalCollection,
} from '../services/productCollectionService.js';

export async function featuredProductsController(req, res, next) {
  try {
    const payload = await getFeaturedProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function popularProductsController(req, res, next) {
  try {
    const payload = await getPopularProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function trendingProductsController(req, res, next) {
  try {
    const payload = await getTrendingProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function newArrivalsController(req, res, next) {
  try {
    const payload = await getNewArrivals(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function recommendedProductsController(req, res, next) {
  try {
    const payload = await getRecommendedProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function productsByCountryController(req, res, next) {
  try {
    const payload = await getProductsByCountry(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function exportProductsController(req, res, next) {
  try {
    const payload = await getExportProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function importProductsController(req, res, next) {
  try {
    const payload = await getImportProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export function createCollectionController(collectionKey) {
  return async (req, res, next) => {
    try {
      const payload = await getVerticalCollection(collectionKey, req.query);
      if (!payload) {
        return res.status(404).json({
          success: false,
          message: `Collection not found: ${collectionKey}`,
        });
      }
      return res.status(200).json({ success: true, ...payload });
    } catch (error) {
      return next(error);
    }
  };
}

export async function getProductByIdController(req, res, next) {
  try {
    const payload = await getProductById(req.params.id);
    if (!payload) {
      return res.status(404).json({
        success: false,
        message: `Product not found: ${req.params.id}`,
      });
    }
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}
