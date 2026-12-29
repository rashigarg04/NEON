import { Router } from 'express';
import { getCurrencyRates } from '../services/currencyService.js';

const router = Router();

router.get('/rates', async (req, res, next) => {
  try {
    const payload = await getCurrencyRates(req.query.base || 'USD');
    return res.json({ success: true, ...payload });
  } catch (error) {
    return next(error);
  }
});

export default router;
