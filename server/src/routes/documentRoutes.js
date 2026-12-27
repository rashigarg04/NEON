import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import Supplier from '../models/Supplier.js';
import SupplierDocument from '../models/SupplierDocument.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getSupplierProducts } from '../services/supplierService.js';

const router = Router();
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_DOCUMENTS = 20;

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

// Looks at the file's first bytes, because names and browser types can be faked.
function detectType(buffer) {
  const start = buffer.subarray(0, 8).toString('hex');
  if (start.startsWith('255044462d')) return 'application/pdf';
  if (start === '89504e470d0a1a0a') return 'image/png';
  if (start.startsWith('ffd8ff')) return 'image/jpeg';
  return null;
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 1, fields: 5 } }).single('file');
const receiveFile = (req, res, next) =>
  upload(req, res, (error) =>
    error ? fail(res, 400, error.code === 'LIMIT_FILE_SIZE' ? 'The file must be 5 MB or smaller.' : 'Upload failed.') : next()
  );

// Public: names of approved certifications only, never the files.
router.get('/public/:supplierId', handle(async (req, res) => {
  const { supplierId } = req.params;
  const documents =
    validId(supplierId) && mongoose.connection.readyState === 1
      ? await SupplierDocument.find({ supplier: supplierId, kind: 'certification', status: 'approved' })
          .select('title productId productName')
          .lean()
      : [];
  res.json({ success: true, documents });
}));

router.use(requireAuth);

router.get('/mine', requireRole('supplier'), handle(async (req, res) => {
  const supplier = await Supplier.findOne({ owner: req.user._id }).lean();
  if (!supplier) return res.json({ success: true, documents: [], products: [] });
  const documents = await SupplierDocument.find({ supplier: supplier._id }).sort({ createdAt: -1 }).lean();
  const listed = await getSupplierProducts(String(supplier._id));
  const products = (listed?.products || []).map((p) => ({ id: p.id, name: p.productName }));
  return res.json({ success: true, documents, products });
}));

router.post('/mine', requireRole('supplier'), receiveFile, handle(async (req, res) => {
  const supplier = await Supplier.findOne({ owner: req.user._id }).lean();
  if (!supplier) return fail(res, 409, 'Submit your company details first.');

  const title = clean(req.body?.title, 120);
  const kind = req.body?.kind;
  if (!title || !['certification', 'business'].includes(kind)) return fail(res, 400, 'Add a title and a document type.');
  if (!req.file) return fail(res, 400, 'Choose a file.');
  const mimeType = detectType(req.file.buffer);
  if (!mimeType) return fail(res, 400, 'Only PDF, JPG and PNG files are allowed.');
  if ((await SupplierDocument.countDocuments({ supplier: supplier._id })) >= MAX_DOCUMENTS) {
    return fail(res, 400, `You can store up to ${MAX_DOCUMENTS} documents.`);
  }

  let product = null;
  if (req.body.productId) {
    const listed = await getSupplierProducts(String(supplier._id));
    product = listed?.products.find((p) => p.id === req.body.productId);
    if (!product) return fail(res, 400, 'Choose one of your own products.');
  }

  await SupplierDocument.create({
    supplier: supplier._id,
    title,
    kind,
    productId: product?.id || '',
    productName: product?.productName || '',
    fileName: clean(req.file.originalname, 150).replace(/[^\w. -]/g, '_') || 'document',
    mimeType,
    size: req.file.size,
    data: req.file.buffer,
  });
  return res.status(201).json({ success: true });
}));

router.delete('/mine/:id', requireRole('supplier'), handle(async (req, res) => {
  const supplier = await Supplier.findOne({ owner: req.user._id }).lean();
  const deleted =
    supplier && validId(req.params.id) && (await SupplierDocument.findOneAndDelete({ _id: req.params.id, supplier: supplier._id }));
  return deleted ? res.json({ success: true }) : fail(res, 404, 'Document not found.');
}));

router.get('/admin', requireRole('admin'), handle(async (_req, res) => {
  const documents = await SupplierDocument.find()
    .populate('supplier', 'companyName')
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  res.json({ success: true, documents });
}));

router.patch('/admin/:id', requireRole('admin'), handle(async (req, res) => {
  const status = req.body?.status;
  const reviewNote = clean(req.body?.note, 500);
  if (!['approved', 'rejected'].includes(status)) return fail(res, 400, 'Choose a valid status.');
  if (status === 'rejected' && !reviewNote) return fail(res, 400, 'Give a reason for rejecting.');
  const updated = validId(req.params.id) && (await SupplierDocument.findByIdAndUpdate(req.params.id, { status, reviewNote }));
  return updated ? res.json({ success: true }) : fail(res, 404, 'Document not found.');
}));

// Only the owning supplier or an admin can open a file.
router.get('/:id/file', handle(async (req, res) => {
  const document = validId(req.params.id) && (await SupplierDocument.findById(req.params.id).select('+data'));
  if (!document) return fail(res, 404, 'Document not found.');
  if (req.user.role !== 'admin') {
    const owns = await Supplier.exists({ _id: document.supplier, owner: req.user._id });
    // Same answer as a missing file, so others cannot discover which files exist.
    if (!owns) return fail(res, 404, 'Document not found.');
  }
  res.set({
    'Content-Type': document.mimeType,
    'Content-Disposition': `attachment; filename="${document.fileName}"`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store',
  });
  return res.send(document.data);
}));

export default router;