import { Router } from 'express';
import { discoverSuppliers } from '../services/supplierDiscoveryService.js';
import {
  getSupplierByIdController,
  getSupplierProductsController,
  listSuppliersController,
} from '../controllers/supplierController.js';

const router = Router();

router.get('/', listSuppliersController);
router.get('/:id', getSupplierByIdController);
router.get('/:id/products', getSupplierProductsController);
router.get('/discover', (req, res, next) =>
  discoverSuppliers(req.query)
    .then((payload) => res.json({ success: true, ...payload }))
    .catch(next)
);

export default router;
