import { discoverProducts } from '../services/productDiscoveryService.js';

export async function discoverProductsController(req, res, next) {
  try {
    const payload = await discoverProducts(req.query);
    return res.status(200).json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
}
