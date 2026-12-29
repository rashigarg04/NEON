import mongoose from 'mongoose';

export const TRADE_DOCUMENT_TYPES = [
  'commercial_invoice',
  'proforma_invoice',
  'packing_list',
  'purchase_order',
  'certificate_of_origin',
  'shipping_document',
];

const tradeDocumentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    uploaderRole: {
      type: String,
      enum: ['buyer', 'supplier', 'admin'],
      required: true,
    },
    documentType: {
      type: String,
      enum: TRADE_DOCUMENT_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    referenceNumber: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
      min: 1,
    },
    // Excluded from default queries to keep metadata responses fast and lightweight.
    data: {
      type: Buffer,
      required: true,
      select: false,
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewNote: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

tradeDocumentSchema.index({ order: 1, createdAt: -1 });

const TradeDocument =
  mongoose.models.TradeDocument ||
  mongoose.model('TradeDocument', tradeDocumentSchema);

export default TradeDocument;
