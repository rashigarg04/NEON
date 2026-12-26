import { Router } from 'express';
import {
  getCategoriesController,
  getCategoryBySlugController,
  getSubcategoriesController,
} from '../controllers/categoryController.js';

const router = Router();

router.get('/', getCategoriesController);
router.get('/:slug', getCategoryBySlugController);
router.get('/:slug/subcategories', getSubcategoriesController);

export default router;
