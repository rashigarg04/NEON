import { Router } from 'express';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import SupplierDocument from '../models/SupplierDocument.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('supplier'));

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const lines = (value, max = 30) => clean(value, 3000).split('\n').map((l) => l.trim()).filter(Boolean).slice(0, max);

// Every route below works only on the signed-in user's own company.
router.use((req, _res, next) =>
  Supplier.findOne({ owner: req.user._id })
    .then((supplier) => {
      req.supplier = supplier;
      next();
    })
    .catch(next)
);

const withSupplier = (fn) => (req, res, next) =>
  req.supplier ? fn(req, res).catch(next) : fail(res, 409, 'Submit your company details first.');

router.get('/', (req, res, next) => {
  if (!req.supplier) return res.json({ success: true, supplier: null });
  return withSupplier(async () => {
    const products = await Product.find({ supplierId: req.supplier._id }).sort({ createdAt: -1 }).lean();
    const enquiries = await Enquiry.find({
      $or: [{ supplierId: req.supplier._id }, { productId: { $in: products.map((p) => p._id) } }],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    const documents = await SupplierDocument.find({ supplier: req.supplier._id }).select('status').lean();
    const categories = (await Category.find().select('name').sort({ name: 1 }).lean()).map((c) => c.name);

    res.json({
      success: true,
      supplier: req.supplier,
      products,
      enquiries,
      categories,
      stats: {
        Products: products.length,
        Enquiries: enquiries.length,
        'New enquiries': enquiries.filter((e) => ['pending', 'submitted'].includes(e.status)).length,
        'Approved documents': documents.filter((d) => d.status === 'approved').length,
        'Documents waiting': documents.filter((d) => d.status === 'pending').length,
      },
    });
  })(req, res, next);
});

// Name, country and registration details change only through verification.
router.patch('/profile', withSupplier(async (req, res) => {
  const body = req.body || {};
  const year = Number(body.yearEstablished) || undefined;
  const description = clean(body.profileDescription, 2000);
  if (!description) return fail(res, 400, 'Add a company description.');
  if (year && (!Number.isInteger(year) || year < 1800 || year > new Date().getFullYear())) {
    return fail(res, 400, 'Enter a valid year.');
  }
  req.supplier.set({
    profileDescription: description,
    businessType: clean(body.businessType, 100),
    yearEstablished: year,
    manufacturingCapabilities: lines(body.manufacturingCapabilities),
    productPortfolio: lines(body.productPortfolio),
    exportMarkets: lines(body.exportMarkets),
  });
  await req.supplier.save();
  return res.json({ success: true });
}));

async function productFields(body = {}) {
  const fields = {
    productName: clean(body.productName, 150),
    description: clean(body.description, 3000),
    category: clean(body.category, 100),
    countryOfOrigin: clean(body.countryOfOrigin, 80),
    hsCode: clean(body.hsCode, 30),
    minimumOrderQuantity: Number(body.minimumOrderQuantity),
    minimumOrderUnit: clean(body.minimumOrderUnit, 30) || 'Units',
    indicativePrice: body.indicativePrice === '' || body.indicativePrice == null ? null : Number(body.indicativePrice),
    availabilityStatus: body.availabilityStatus,
    images: lines(body.images, 6),
    technicalSpecifications: lines(body.specifications)
      .map((line) => {
        const [label, ...value] = line.split(':');
        return { label: label.trim(), value: value.join(':').trim() };
      })
      .filter((s) => s.label && s.value),
  };

  let error = '';
  if (!fields.productName || !fields.description || !fields.countryOfOrigin) error = 'Fill in all required fields.';
  else if (!Number.isInteger(fields.minimumOrderQuantity) || fields.minimumOrderQuantity < 1) error = 'Minimum order must be a whole number of 1 or more.';
  else if (fields.indicativePrice !== null && !(fields.indicativePrice >= 0 && Number.isFinite(fields.indicativePrice))) error = 'Price must be 0 or more.';
  else if (!['in_stock', 'made_to_order', 'limited_stock', 'on_request'].includes(fields.availabilityStatus)) error = 'Choose availability.';
  else if (fields.images.some((url) => !url.startsWith('https://'))) error = 'Image links must start with https://';
  else if (!(await Category.exists({ name: fields.category }))) error = 'Choose a category from the list.';
  return { fields, error };
}

async function saveProduct(req, res) {
  if (req.supplier.verificationStatus !== 'verified') return fail(res, 403, 'Only verified suppliers can publish products.');
  const { fields, error } = await productFields(req.body);
  if (error) return fail(res, 400, error);

  let product;
  if (req.params.id) {
    product = mongoose.isValidObjectId(req.params.id) && (await Product.findOne({ _id: req.params.id, supplierId: req.supplier._id }));
    if (!product) return fail(res, 404, 'Product not found.');
  } else {
    const base = fields.productName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
    product = new Product({
      slug: `${base}-${new mongoose.Types.ObjectId().toString().slice(-6)}`,
      supplierId: req.supplier._id,
    });
  }
  product.set({ ...fields, supplierName: req.supplier.companyName, supplierSlug: req.supplier.slug });
  await product.save();
  return res.status(req.params.id ? 200 : 201).json({ success: true });
}

router.post('/products', withSupplier(saveProduct));
router.patch('/products/:id', withSupplier(saveProduct));

router.delete('/products/:id', withSupplier(async (req, res) => {
  const deleted =
    mongoose.isValidObjectId(req.params.id) &&
    (await Product.findOneAndDelete({ _id: req.params.id, supplierId: req.supplier._id }));
  return deleted ? res.json({ success: true }) : fail(res, 404, 'Product not found.');
}));

export default router;