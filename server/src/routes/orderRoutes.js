import { Router } from 'express';
import mongoose from 'mongoose';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Enquiry from '../models/Enquiry.js';
import Product from '../models/Product.js';
import Supplier from '../models/Supplier.js';
import { isValidIntlPhone } from '../models/Address.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getSupplierOwnerId, notifyUser } from '../services/notificationService.js';
import { recordAuditEvent } from '../services/auditService.js';

const router = Router();
router.use(requireAuth, requireRole('buyer', 'supplier'));

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const clean = (val, max = 500) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';

const SUPPLIER_TRANSITIONS = {
  Requested: ['Under Review', 'Confirmed', 'Cancelled'],
  'Under Review': ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

const BUYER_TRANSITIONS = {
  Requested: ['Cancelled'],
  'Under Review': ['Cancelled'],
};

async function ownOrderFilter(user) {
  if (user.role === 'buyer') return { buyer: user._id };
  const supplier = await Supplier.findOne({ owner: user._id }).lean();
  if (!supplier) return null;
  return { supplier: supplier._id };
}

router.post(
  '/',
  requireRole('buyer'),
  handle(async (req, res) => {
    const body = req.body || {};
    const requestedQuantity = Number(body.requestedQuantity);
    const destinationCountry = clean(body.destinationCountry, 100);
    const orderNotes = clean(body.orderNotes, 2000);
    const unit = clean(body.unit, 30) || 'Units';
    const agreedUnitPrice =
      body.agreedUnitPrice === '' || body.agreedUnitPrice == null
        ? null
        : Number(body.agreedUnitPrice);

    if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
      return fail(res, 400, 'Requested quantity must be a whole number of 1 or more.');
    }
    if (!destinationCountry) {
      return fail(res, 400, 'Destination country is required.');
    }
    if (
      agreedUnitPrice !== null &&
      (!Number.isFinite(agreedUnitPrice) || agreedUnitPrice < 0)
    ) {
      return fail(res, 400, 'Agreed unit price must be 0 or greater.');
    }

    let product = null;
    let supplier = null;
    let enquiry = null;
    let productName = clean(body.productName, 150);

    if (body.enquiryId && mongoose.isValidObjectId(body.enquiryId)) {
      enquiry = await Enquiry.findOne({
        _id: body.enquiryId,
        buyer: req.user._id,
      }).lean();
      if (!enquiry) {
        return fail(res, 404, 'Referenced enquiry was not found.');
      }
      if (enquiry.productId) {
        product = await Product.findById(enquiry.productId).lean();
      }
      if (enquiry.supplierId) {
        supplier = await Supplier.findById(enquiry.supplierId).lean();
      }
      productName = productName || enquiry.productName || product?.productName || '';
    } else if (body.productId && mongoose.isValidObjectId(body.productId)) {
      product = await Product.findById(body.productId).lean();
      if (!product) {
        return fail(res, 404, 'Referenced product was not found.');
      }
      productName = product.productName;
      if (product.supplierId) {
        supplier = await Supplier.findById(product.supplierId).lean();
      } else if (product.supplierSlug) {
        supplier = await Supplier.findOne({ slug: product.supplierSlug }).lean();
      }
    }

    if (!supplier && body.supplierId && mongoose.isValidObjectId(body.supplierId)) {
      supplier = await Supplier.findById(body.supplierId).lean();
    }

    if (!supplier) {
      return fail(
        res,
        400,
        'Order requests must be linked to a registered supplier.'
      );
    }
    if (!productName) {
      return fail(res, 400, 'Product name is required.');
    }

    const shortCode = new mongoose.Types.ObjectId().toString().slice(-6).toUpperCase();
    const rawAddr = body.shippingAddress && typeof body.shippingAddress === 'object' ? body.shippingAddress : null;
    if (rawAddr?.phone && !isValidIntlPhone(rawAddr.phone)) {
      return fail(res, 400, 'Enter a valid international phone number for shipping address.');
    }
    const shippingAddress = rawAddr
      ? {
          street: clean(rawAddr.street, 200),
          city: clean(rawAddr.city, 100),
          state: clean(rawAddr.state, 100),
          postalCode: clean(rawAddr.postalCode, 30),
          country: clean(rawAddr.country, 100) || destinationCountry,
          phone: clean(rawAddr.phone, 30),
        }
      : undefined;

    const order = await Order.create({
      orderNumber: `NEON-ORD-${shortCode}`,
      buyer: req.user._id,
      buyerName: req.user.name,
      buyerEmail: req.user.email,
      supplier: supplier._id,
      supplierName: supplier.companyName,
      product: product?._id || null,
      productName,
      enquiry: enquiry?._id || null,
      requestedQuantity,
      unit,
      agreedUnitPrice,
      currency: clean(body.currency, 6).toUpperCase() || 'USD',
      destinationCountry,
      shippingAddress,
      orderNotes,
      status: 'Requested',
      statusHistory: [
        {
          status: 'Requested',
          note: 'Order request submitted by buyer.',
          updatedByRole: 'buyer',
          at: new Date(),
        },
      ],
    });

    if (supplier.owner) {
      await notifyUser({
        recipient: supplier.owner,
        type: 'order_created',
        title: `New Order Request ${order.orderNumber}`,
        message: `${req.user.name} requested ${requestedQuantity} ${unit} of ${productName}.`,
        link: '/orders',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Order request created successfully.',
      order,
    });
  })
);

router.get(
  '/',
  handle(async (req, res) => {
    const filter = await ownOrderFilter(req.user);
    if (!filter) return res.json({ success: true, orders: [] });

    const { status } = req.query;
    if (status && ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({ success: true, orders });
  })
);

router.get(
  '/:id',
  handle(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return fail(res, 404, 'Order not found.');
    }
    const filter = await ownOrderFilter(req.user);
    if (!filter) return fail(res, 404, 'Order not found.');

    const order = await Order.findOne({ ...filter, _id: req.params.id }).lean();
    return order
      ? res.json({ success: true, order })
      : fail(res, 404, 'Order not found.');
  })
);

router.patch(
  '/:id/status',
  handle(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return fail(res, 404, 'Order not found.');
    }
    const filter = await ownOrderFilter(req.user);
    if (!filter) return fail(res, 404, 'Order not found.');

    const nextStatus = clean(req.body?.status, 40);
    const note = clean(req.body?.note, 500);
    if (!ORDER_STATUSES.includes(nextStatus)) {
      return fail(res, 400, 'Invalid order status.');
    }

    const order = await Order.findOne({ ...filter, _id: req.params.id });
    if (!order) return fail(res, 404, 'Order not found.');

    const allowedMap =
      req.user.role === 'supplier' ? SUPPLIER_TRANSITIONS : BUYER_TRANSITIONS;
    const allowedNext = allowedMap[order.status] || [];

    if (!allowedNext.includes(nextStatus)) {
      return fail(
        res,
        409,
        `Cannot transition order from ${order.status} to ${nextStatus}.`
      );
    }

    if (
      req.user.role === 'supplier' &&
      req.body?.agreedUnitPrice !== undefined &&
      req.body?.agreedUnitPrice !== '' &&
      req.body?.agreedUnitPrice !== null
    ) {
      const price = Number(req.body.agreedUnitPrice);
      if (!Number.isFinite(price) || price < 0) {
        return fail(res, 400, 'Agreed unit price must be 0 or greater.');
      }
      order.agreedUnitPrice = price;
    }

    order.status = nextStatus;
    order.statusHistory.push({
      status: nextStatus,
      note: note || `Status updated to ${nextStatus}.`,
      updatedByRole: req.user.role,
      at: new Date(),
    });

    await order.save();

    await recordAuditEvent({
      eventType: 'order.status_updated',
      user: req.user,
      targetType: 'Order',
      targetId: order._id,
      summary: `Order ${order.orderNumber} updated to ${nextStatus}.`,
    });

    const recipient =
      req.user.role === 'supplier'
        ? order.buyer
        : await getSupplierOwnerId(order.supplier);
    if (recipient) {
      await notifyUser({
        recipient,
        type: 'order_status',
        title: `Order ${order.orderNumber}: ${nextStatus}`,
        message: `${order.productName} order status updated to ${nextStatus}.`,
        link: '/orders',
      });
    }

    return res.json({
      success: true,
      message: `Order updated to ${nextStatus}.`,
      order,
    });
  })
);

export default router;
