import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Supplier from '../models/Supplier.js';
import Shipment, {
  SHIPMENT_STATUSES,
  SHIPPING_METHODS,
} from '../models/Shipment.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { notifyUser } from '../services/notificationService.js';

const router = Router();
router.use(requireAuth);

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const clean = (val, max = 120) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

async function canAccessOrder(orderId, user) {
  if (!validId(orderId)) return null;
  const order = await Order.findById(orderId).lean();
  if (!order) return null;

  if (user.role === 'admin') return order;
  if (user.role === 'buyer' && String(order.buyer) === String(user._id)) {
    return order;
  }
  if (user.role === 'supplier') {
    const supplier = await Supplier.findOne({ owner: user._id })
      .select('_id')
      .lean();
    if (supplier && String(order.supplier) === String(supplier._id)) {
      return order;
    }
  }
  return null;
}

router.get(
  '/order/:orderId',
  handle(async (req, res) => {
    const order = await canAccessOrder(req.params.orderId, req.user);
    if (!order) return fail(res, 404, 'Order not found.');

    const shipment = await Shipment.findOne({ order: order._id }).lean();
    return res.json({ success: true, shipment: shipment || null });
  })
);

router.post(
  '/order/:orderId',
  requireRole('supplier'),
  handle(async (req, res) => {
    const order = await canAccessOrder(req.params.orderId, req.user);
    if (!order) return fail(res, 404, 'Order not found.');

    const existing = await Shipment.findOne({ order: order._id }).lean();
    if (existing) {
      return fail(res, 409, 'A shipment record already exists for this order.');
    }

    const body = req.body || {};
    const shippingMethod = clean(body.shippingMethod, 40);
    const carrierName = clean(body.carrierName, 120);
    const originLocation = clean(body.originLocation, 120);
    const destinationLocation =
      clean(body.destinationLocation, 120) || order.destinationCountry;
    const trackingReference = clean(body.trackingReference, 100);
    const estimatedDeliveryDate = body.estimatedDeliveryDate
      ? new Date(body.estimatedDeliveryDate)
      : null;

    if (!SHIPPING_METHODS.includes(shippingMethod)) {
      return fail(res, 400, 'Choose a valid shipping method.');
    }
    if (!carrierName || !originLocation || !destinationLocation) {
      return fail(
        res,
        400,
        'Carrier name, origin location, and destination location are required.'
      );
    }
    if (estimatedDeliveryDate && Number.isNaN(estimatedDeliveryDate.getTime())) {
      return fail(res, 400, 'Enter a valid estimated delivery date.');
    }

    const shortCode = new mongoose.Types.ObjectId().toString().slice(-6).toUpperCase();
    const shipment = await Shipment.create({
      order: order._id,
      supplier: order.supplier,
      buyer: order.buyer,
      shipmentReference: `NEON-SHP-${shortCode}`,
      shippingMethod,
      carrierName,
      trackingReference,
      originLocation,
      destinationLocation,
      estimatedDeliveryDate,
      status: 'Pending',
      history: [
        {
          status: 'Pending',
          location: originLocation,
          note: 'Shipment record created by supplier.',
          at: new Date(),
        },
      ],
    });

    await notifyUser({
      recipient: order.buyer,
      type: 'order_status',
      title: `Shipment Created for ${order.orderNumber}`,
      message: `${carrierName} (${shippingMethod.replace('_', ' ')}) scheduled from ${originLocation} to ${destinationLocation}.`,
      link: '/orders',
    });

    return res.status(201).json({
      success: true,
      message: 'Shipment record created.',
      shipment,
    });
  })
);

router.patch(
  '/:id/status',
  requireRole('supplier'),
  handle(async (req, res) => {
    if (!validId(req.params.id)) return fail(res, 404, 'Shipment not found.');

    const supplier = await Supplier.findOne({ owner: req.user._id })
      .select('_id')
      .lean();
    if (!supplier) return fail(res, 404, 'Shipment not found.');

    const shipment = await Shipment.findOne({
      _id: req.params.id,
      supplier: supplier._id,
    });
    if (!shipment) return fail(res, 404, 'Shipment not found.');

    const status = clean(req.body?.status, 40);
    const location = clean(req.body?.location, 120);
    const note = clean(req.body?.note, 300);

    if (!SHIPMENT_STATUSES.includes(status)) {
      return fail(res, 400, 'Choose a valid shipment status.');
    }

    shipment.status = status;
    if (status === 'Dispatched' && !shipment.dispatchedAt) {
      shipment.dispatchedAt = new Date();
    }
    if (status === 'Delivered' && !shipment.actualDeliveryDate) {
      shipment.actualDeliveryDate = new Date();
    }
    shipment.history.push({
      status,
      location,
      note: note || `Shipment updated to ${status}.`,
      at: new Date(),
    });

    await shipment.save();

    await notifyUser({
      recipient: shipment.buyer,
      type: 'order_status',
      title: `Shipment ${shipment.shipmentReference}: ${status}`,
      message: location ? `${status} at ${location}.` : `Shipment status updated to ${status}.`,
      link: '/orders',
    });

    return res.json({
      success: true,
      message: `Shipment updated to ${status}.`,
      shipment,
    });
  })
);

export default router;
