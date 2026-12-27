import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['buyer', 'supplier', 'admin'], default: 'buyer' },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);