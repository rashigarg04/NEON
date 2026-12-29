import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    // Set only from the sign-in cookie, never from the form.
buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    buyerName: {
      type: String,
      required: true,
      trim: true,
    },
    buyerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    buyerCompany: {
      type: String,
      default: '',
      trim: true,
    },
    buyerPhone: {
      type: String,
      default: '',
      trim: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productSlug: {
      type: String,
      default: '',
      trim: true,
    },
    productName: {
      type: String,
      default: '',
      trim: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
    supplierName: {
      type: String,
      default: '',
      trim: true,
    },
    enquiryType: {
      type: String,
      enum: ['export', 'import', 'sourcing', 'general'],
      required: true,
      default: 'sourcing',
    },
    quantity: {
      type: Number,
      min: 1,
      default: null,
    },
    unit: {
      type: String,
      default: 'Units',
      trim: true,
    },
    destinationMarket: {
      type: String,
      default: '',
      trim: true,
    },
    additionalRequirements: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
  type: String,
  // The last three are old values, kept so earlier records stay valid.
  enum: ['pending', 'responded', 'accepted', 'closed', 'submitted', 'under_review', 'quoted'],
  default: 'pending',
},
responses: [{ _id: false, message: String, at: Date }],
history: [{ _id: false, status: String, at: Date }],
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ buyer: 1, createdAt: -1 });
enquirySchema.index({ supplierId: 1, createdAt: -1 });
enquirySchema.index({ productId: 1 });
enquirySchema.index({ status: 1, createdAt: -1 });

const Enquiry =
  mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);

export default Enquiry;
