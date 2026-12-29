import mongoose from 'mongoose';
import { TRADE_DOCUMENT_TYPES } from './TradeDocument.js';

const complianceReferenceSchema = new mongoose.Schema(
  {
    hsCode: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    destinationCountry: {
      type: String,
      default: 'Global',
      trim: true,
      maxlength: 100,
    },
    requiredDocumentTypes: {
      type: [String],
      enum: TRADE_DOCUMENT_TYPES,
      default: ['commercial_invoice', 'packing_list', 'certificate_of_origin'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

complianceReferenceSchema.index({ hsCode: 1, destinationCountry: 1 });

const ComplianceReference =
  mongoose.models.ComplianceReference ||
  mongoose.model('ComplianceReference', complianceReferenceSchema);

export default ComplianceReference;
