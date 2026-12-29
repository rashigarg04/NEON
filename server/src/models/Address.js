import mongoose from 'mongoose';

export const INTL_PHONE_RE = /^\+?[1-9]\d{6,14}$/;

export function isValidIntlPhone(phone) {
  if (!phone) return true;
  const compact = String(phone).replace(/[\s\-()]/g, '');
  return INTL_PHONE_RE.test(compact);
}

export const addressSchema = new mongoose.Schema(
  {
    street: { type: String, default: '', trim: true, maxlength: 200 },
    city: { type: String, default: '', trim: true, maxlength: 100 },
    state: { type: String, default: '', trim: true, maxlength: 100 },
    postalCode: { type: String, default: '', trim: true, maxlength: 30 },
    country: { type: String, default: '', trim: true, maxlength: 100 },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 30,
      validate: {
        validator: isValidIntlPhone,
        message: 'Enter a valid international phone number (e.g. +919876543210).',
      },
    },
  },
  { _id: false }
);
