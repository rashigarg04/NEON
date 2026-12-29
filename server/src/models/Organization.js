import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    orgRole: {
      type: String,
      enum: ['owner', 'manager', 'member'],
      default: 'member',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const invitationSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true },
    orgRole: {
      type: String,
      enum: ['manager', 'member'],
      default: 'member',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'revoked'],
      default: 'pending',
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    invitedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    companyType: {
      type: String,
      enum: ['buyer_company', 'supplier_company', 'trading_house'],
      default: 'trading_house',
    },
    country: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    website: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: {
      type: [memberSchema],
      default: [],
    },
    invitations: {
      type: [invitationSchema],
      default: [],
    },
  },
  { timestamps: true }
);

organizationSchema.index({ 'members.user': 1 });
organizationSchema.index({ 'invitations.email': 1 });

const Organization =
  mongoose.models.Organization ||
  mongoose.model('Organization', organizationSchema);

export default Organization;
