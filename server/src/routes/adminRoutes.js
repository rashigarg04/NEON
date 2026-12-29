import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Shipment from '../models/Shipment.js';
import TradeDocument from '../models/TradeDocument.js';
import Category from '../models/Category.js';
import AuditLog from '../models/AuditLog.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { recordAuditEvent } from '../services/auditService.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
}).single('file');

router.get(
  '/overview',
  handle(async (_req, res) => {
    const [users, products, orders, shipments, tradeDocuments, auditLogs] =
      await Promise.all([
        User.find()
          .select('name email role createdAt')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean(),
        Product.find()
          .select('productName category supplierName approvedForPublication createdAt')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean(),
        Order.find()
          .select('orderNumber productName buyerName supplierName status createdAt')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean(),
        Shipment.find()
          .select('shipmentReference carrierName originLocation destinationLocation status createdAt')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean(),
        TradeDocument.find()
          .select('title documentType fileName status uploaderRole createdAt')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean(),
        AuditLog.find().sort({ createdAt: -1 }).limit(80).lean(),
      ]);

    return res.json({
      success: true,
      users,
      products,
      orders,
      shipments,
      tradeDocuments,
      auditLogs,
    });
  })
);

router.patch(
  '/products/:id/publication',
  handle(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return fail(res, 404, 'Product not found.');
    }
    const approved = Boolean(req.body?.approvedForPublication);
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { approvedForPublication: approved },
      { new: true }
    )
      .select('productName approvedForPublication')
      .lean();

    if (!updated) return fail(res, 404, 'Product not found.');

    await recordAuditEvent({
      eventType: 'admin.product_publication_changed',
      user: req.user,
      targetType: 'Product',
      targetId: updated._id,
      summary: `Set "${updated.productName}" publication to ${approved}.`,
    });

    return res.json({ success: true, product: updated });
  })
);

router.post(
  '/import/categories',
  (req, res, next) =>
    csvUpload(req, res, (err) =>
      err ? fail(res, 400, 'CSV file upload failed (max 2 MB).') : next()
    ),
  handle(async (req, res) => {
    const rawCsv = req.file
      ? req.file.buffer.toString('utf8')
      : typeof req.body?.csv === 'string'
        ? req.body.csv
        : '';

    if (!rawCsv.trim()) {
      return fail(res, 400, 'Provide a CSV file or CSV text (name,slug,description).');
    }

    const lines = rawCsv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      return fail(res, 400, 'CSV content is empty.');
    }

    // Skip header row if present
    const startIdx = lines[0].toLowerCase().startsWith('name,') ? 1 : 0;
    const existingSlugs = new Set(
      (await Category.find().select('slug').lean()).map((c) => c.slug)
    );
    const seenSlugs = new Set();

    let inserted = 0;
    let skippedDuplicates = 0;
    let invalidRows = 0;
    const errors = [];
    const toInsert = [];

    for (let i = startIdx; i < lines.length; i += 1) {
      const parts = lines[i].split(',').map((p) => p.trim());
      const [name, rawSlug, ...descParts] = parts;
      const slug = (rawSlug || '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '');
      const description = descParts.join(', ').trim() || `${name} category`;

      if (!name || !slug) {
        invalidRows += 1;
        errors.push(`Row ${i + 1}: missing name or valid slug.`);
        continue;
      }

      if (existingSlugs.has(slug) || seenSlugs.has(slug)) {
        skippedDuplicates += 1;
        continue;
      }

      seenSlugs.add(slug);
      toInsert.push({
        name: name.slice(0, 120),
        slug: slug.slice(0, 120),
        description: description.slice(0, 300),
        isActive: true,
      });
    }

    if (toInsert.length > 0) {
      const docs = await Category.insertMany(toInsert, { ordered: false });
      inserted = docs.length;
    }

    await recordAuditEvent({
      eventType: 'admin.bulk_import_categories',
      user: req.user,
      targetType: 'Category',
      summary: `Bulk category import: ${inserted} inserted, ${skippedDuplicates} duplicates skipped, ${invalidRows} invalid.`,
    });

    return res.status(200).json({
      success: true,
      summary: {
        inserted,
        skippedDuplicates,
        invalidRows,
        errors: errors.slice(0, 10),
      },
    });
  })
);

export default router;
