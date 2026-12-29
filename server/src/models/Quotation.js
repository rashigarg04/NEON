import mongoose from 'mongoose';

export const QUOTATION_STATUSES = [
  'Pending Review',
  'Accepted',
  'Rejected',
  'Revised',
  'Expired',
];

const negotiationEntrySchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    quotedUnitPrice: { type: Number, required: true },
    minimumOrderQuantity: { type: Number, required: true },
    proposedQuantity: { type: Number, required: true },
    validUntil: { type: Date, required: true },
    status: { type: String, enum: QUOTATION_STATUSES, required: true },
    note: { type: String, default: '', trim: true, maxlength: 500 },
    byRole: { type: String, enum: ['buyer', 'supplier'], required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: true,
      index: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    quotedUnitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
      trim: true,
      maxlength: 6,
    },
    minimumOrderQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    proposedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unit: {
      type: String,
      default: 'Units',
      trim: true,
      maxlength: 30,
    },
    validUntil: {
      type: Date,
      required: true,
    },
    terms: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: QUOTATION_STATUSES,
      default: 'Pending Review',
      index: true,
    },
    negotiationHistory: {
      type: [negotiationEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

quotationSchema.index({ enquiry: 1, createdAt: -1 });

const Quotation =
  mongoose.models.Quotation || mongoose.model('Quotation', quotationSchema);

export default Quotation;
