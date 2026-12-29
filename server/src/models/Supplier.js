import mongoose from 'mongoose';
import { addressSchema } from './Address.js';

const supplierSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    profileDescription: {
      type: String,
      required: true,
      trim: true,
    },
    countryOfOperation: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    city: {
      type: String,
      default: '',
      trim: true,
    },
    businessAddress: {
      type: addressSchema,
      select: false,
      default: undefined,
    },
    manufacturingCapabilities: {
      type: [String],
      default: [],
    },
    productPortfolio: {
      type: [String],
      default: [],
    },
    exportMarkets: {
      type: [String],
      default: [],
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'under_review', 'verified', 'rejected'],
      default: 'unverified',
      index: true,
    },
    verificationEvidence: {
      type: String,
      default: '',
      trim: true,
    },
    logoUrl: { type: String, default: '', trim: true },
imageUrls: { type: [String], default: [] },
businessType: { type: String, default: '', trim: true },
yearEstablished: { type: Number, min: 1800, max: 2100 },
owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
// Private review details: never include these in public responses.
verification: {
  registrationNumber: String,
  contactPerson: String,
  submittedAt: Date,
  reviewNote: String,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date,
},
    isActive: {
      type: Boolean,
      default: true,
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

supplierSchema.index({ isActive: 1, verificationStatus: 1 });

const Supplier =
  mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);

export default Supplier;
