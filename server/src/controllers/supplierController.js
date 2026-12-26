import {
  getSupplierById,
  getSupplierProducts,
  listSuppliers,
} from '../services/supplierService.js';

export async function listSuppliersController(req, res, next) {
  try {
    const payload = await listSuppliers(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function getSupplierByIdController(req, res, next) {
  try {
    const payload = await getSupplierById(req.params.id);
    if (!payload) {
      return res.status(404).json({
        success: false,
        message: `Supplier not found: ${req.params.id}`,
      });
    }
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}

export async function getSupplierProductsController(req, res, next) {
  try {
    const payload = await getSupplierProducts(req.params.id);
    if (!payload) {
      return res.status(404).json({
        success: false,
        message: `Supplier not found: ${req.params.id}`,
      });
    }
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}
