import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true },
    title: { type: String, required: true, maxlength: 120 },
    kind: { type: String, enum: ['certification', 'business'], required: true },
    productId: { type: String, default: '' },
    productName: { type: String, default: '' },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    // Left out of queries unless asked for, so lists stay small.
    data: { type: Buffer, required: true, select: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.SupplierDocument || mongoose.model('SupplierDocument', documentSchema);