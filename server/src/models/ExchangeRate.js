import mongoose from 'mongoose';

const exchangeRateSchema = new mongoose.Schema(
  {
    base: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    rates: {
      type: Map,
      of: Number,
      default: {},
    },
    source: {
      type: String,
      default: 'external_api',
      trim: true,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const ExchangeRate =
  mongoose.models.ExchangeRate ||
  mongoose.model('ExchangeRate', exchangeRateSchema);

export default ExchangeRate;
