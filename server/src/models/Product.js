import mongoose from 'mongoose';

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    productName: {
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
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    subcategory: {
      type: String,
      default: '',
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    technicalSpecifications: {
      type: [specificationSchema],
      default: [],
    },
    modelNumber: {
      type: String,
      default: '',
      trim: true,
    },
    hsCode: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    countryOfOrigin: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    supplierName: {
      type: String,
      required: true,
      trim: true,
    },
    supplierSlug: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
    minimumOrderQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    minimumOrderUnit: {
      type: String,
      default: 'Units',
      trim: true,
    },
    indicativePrice: {
      type: Number,
      default: null,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
      trim: true,
    },
    packagingInformation: {
      type: String,
      default: '',
      trim: true,
    },
    availabilityStatus: {
      type: String,
      enum: ['in_stock', 'made_to_order', 'limited_stock', 'on_request'],
      default: 'on_request',
    },
    tradeClassification: {
      type: String,
      enum: ['export', 'import', 'both', 'general'],
      default: 'general',
      index: true,
    },
    exportReady: {
      type: Boolean,
      default: false,
    },
    exportDocumentation: {
      type: [String],
      default: [],
    },
    exportDestinations: {
      type: [String],
      default: [],
    },
    importRequirements: {
      type: [String],
      default: [],
    },
    destinationMarkets: {
      type: [String],
      default: [],
    },
    certifications: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    approvedForPublication: {
      type: Boolean,
      default: true,
      index: true,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    enquiryCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    recentActivityCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    keywords: {
      type: [String],
      default: [],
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

productSchema.index({
  productName: 'text',
  description: 'text',
  category: 'text',
  keywords: 'text',
  supplierName: 'text',
});
productSchema.index({ approvedForPublication: 1, featured: 1, createdAt: -1 });
productSchema.index({ approvedForPublication: 1, category: 1, createdAt: -1 });
productSchema.index({ supplierId: 1, createdAt: -1 });

const Product =
  mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;
