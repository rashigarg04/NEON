import { Router } from 'express';
import { discoverProductsController } from '../controllers/productDiscoveryController.js';
import {
  aiSearchController,
  documentSearchController,
  getSuggestionsController,
  imageSearchController,
  searchProductsController,
} from '../controllers/productSearchController.js';
import {
  createCollectionController,
  exportProductsController,
  featuredProductsController,
  getProductByIdController,
  importProductsController,
  newArrivalsController,
  popularProductsController,
  productsByCountryController,
  recommendedProductsController,
  trendingProductsController,
} from '../controllers/productShowcaseController.js';
import {
  handleDocumentUpload,
  handleImageUpload,
} from '../middleware/upload.js';

const router = Router();

// Search & Discovery (Phase 3 & Phase 14)
router.get('/discover', discoverProductsController);
router.get('/search', searchProductsController);
router.get('/suggestions', getSuggestionsController);
router.post('/ai-search', aiSearchController);
router.post('/image-search', handleImageUpload, imageSearchController);
router.post('/document-search', handleDocumentUpload, documentSearchController);

// Showcase Endpoints (Phase 5)
router.get('/featured', featuredProductsController);
router.get('/popular', popularProductsController);
router.get('/trending', trendingProductsController);
router.get('/new-arrivals', newArrivalsController);

// Phase 6 Endpoints (Sections 08, 10, 11, 12, 13-18) — registered BEFORE /:id
router.get('/recommended', recommendedProductsController);
router.get('/by-country', productsByCountryController);
router.get('/export', exportProductsController);
router.get('/import', importProductsController);
router.get('/industrial', createCollectionController('industrial'));
router.get('/agriculture', createCollectionController('agriculture'));
router.get('/electronics', createCollectionController('electronics'));
router.get('/automotive', createCollectionController('automotive'));
router.get('/medical', createCollectionController('medical'));
router.get('/consumer', createCollectionController('consumer'));

// Single Product Details
router.get('/:id', getProductByIdController);

export default router;
