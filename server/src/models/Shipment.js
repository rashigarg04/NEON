import mongoose from 'mongoose';

export const SHIPMENT_STATUSES = [
  'Pending',
  'Ready for Dispatch',
  'Dispatched',
  'In Transit',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
  'Delayed',
  'Cancelled',
];

export const SHIPPING_METHODS = [
  'sea_freight',
  'air_freight',
  'road_freight',
  'express_courier',
  'multimodal',
];

const shipmentHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: SHIPMENT_STATUSES,
      required: true,
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    at: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
      index: true,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    shipmentReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    shippingMethod: {
      type: String,
      enum: SHIPPING_METHODS,
      required: true,
      default: 'sea_freight',
    },
    carrierName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    trackingReference: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    originLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    destinationLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    dispatchedAt: {
      type: Date,
      default: null,
    },
    estimatedDeliveryDate: {
      type: Date,
      default: null,
    },
    actualDeliveryDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: SHIPMENT_STATUSES,
      default: 'Pending',
      index: true,
    },
    history: {
      type: [shipmentHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

const Shipment =
  mongoose.models.Shipment || mongoose.model('Shipment', shipmentSchema);

export default Shipment;
