import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { generateReport, toCsv } from '../services/reportService.js';

const router = Router();
router.use(requireAuth);

const ALLOWED_TYPES = new Set(['enquiries', 'orders', 'products', 'suppliers']);

router.get('/:type', async (req, res, next) => {
  try {
    const type = String(req.params.type || '').toLowerCase();
    if (!ALLOWED_TYPES.has(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report type. Allowed: enquiries, orders, products, suppliers.',
      });
    }

    const range = String(req.query.range || '30d');
    const format = String(req.query.format || 'json').toLowerCase();

    const { headers, rows } = await generateReport({
      type,
      user: req.user,
      range,
    });

    if (format === 'csv') {
      const csv = toCsv(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="neon-${type}-report-${range}.csv"`
      );
      return res.status(200).send(csv);
    }

    return res.status(200).json({
      success: true,
      type,
      range,
      total: rows.length,
      headers,
      rows,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
