import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    senderRole: {
      type: String,
      enum: ['buyer', 'supplier'],
      required: true,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    readBy: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
  },
  { timestamps: true }
);

messageSchema.index({ enquiry: 1, createdAt: 1 });

const Message =
  mongoose.models.Message || mongoose.model('Message', messageSchema);

export default Message;
