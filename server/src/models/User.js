import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['buyer', 'supplier', 'admin'], default: 'buyer' },
    notificationPreferences: {
      inAppEnquiries: { type: Boolean, default: true },
      inAppOrders: { type: Boolean, default: true },
      inAppMessages: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: false },
      securityAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
