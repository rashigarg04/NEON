import mongoose from 'mongoose';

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
      enum: ['verified', 'pending', 'unverified'],
      default: 'unverified',
      index: true,
    },
    verificationEvidence: {
      type: String,
      default: '',
      trim: true,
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

const Supplier =
  mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);

export default Supplier;
