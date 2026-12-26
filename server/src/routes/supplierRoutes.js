import { Router } from 'express';
import {
  getSupplierByIdController,
  getSupplierProductsController,
  listSuppliersController,
} from '../controllers/supplierController.js';

const router = Router();

router.get('/', listSuppliersController);
router.get('/:id', getSupplierByIdController);
router.get('/:id/products', getSupplierProductsController);

export default router;
