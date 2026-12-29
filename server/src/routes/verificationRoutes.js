import { Router } from 'express';
import mongoose from 'mongoose';
import Supplier from '../models/Supplier.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import Product from '../models/Product.js';
import { recordAuditEvent } from '../services/auditService.js';

const router = Router();
router.use(requireAuth);

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/mine', requireRole('supplier'), handle(async (req, res) => {
  const supplier = await Supplier.findOne({ owner: req.user._id }).lean();
  res.json({ success: true, supplier });
}));

router.post('/mine', requireRole('supplier'), handle(async (req, res) => {
  const body = req.body || {};
  const profile = {
    companyName: clean(body.companyName, 150),
    profileDescription: clean(body.profileDescription, 2000),
    countryOfOperation: clean(body.countryOfOperation, 80),
    city: clean(body.city, 80),
  };
  const registrationNumber = clean(body.registrationNumber, 80);
  const contactPerson = clean(body.contactPerson, 100);

  if (!profile.companyName || !profile.profileDescription || !profile.countryOfOperation || !registrationNumber || !contactPerson) {
    return fail(res, 400, 'Fill in all required fields.');
  }

  let supplier = await Supplier.findOne({ owner: req.user._id });

  // Stops one account from posing as a company that is already listed.
  const sameName = await Supplier.findOne({ companyName: new RegExp(`^${escape(profile.companyName)}$`, 'i') });
  if (sameName && String(sameName._id) !== String(supplier?._id)) {
    return fail(res, 409, 'A supplier with this company name already exists.');
  }

  if (!supplier) {
    const base = profile.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'supplier';
    // New profiles stay hidden until an admin approves them.
    supplier = new Supplier({ owner: req.user._id, slug: `${base}-${String(req.user._id).slice(-6)}`, isActive: false });
  }

  supplier.set({
    ...profile,
    verificationStatus: 'pending',
    verificationEvidence: '',
    verification: { registrationNumber, contactPerson, submittedAt: new Date(), reviewNote: '' },
  });
  await supplier.save();
  await recordAuditEvent({
    eventType: 'supplier.verification_reviewed',
    user: req.user,
    targetType: 'Supplier',
    targetId: supplier._id,
    summary: `Supplier "${supplier.companyName}" verification set to ${status}.`,
  });
  return res.status(201).json({ success: true, supplier });
}));

router.get('/admin', requireRole('admin'), handle(async (_req, res) => {
  const suppliers = await Supplier.find({ 'verification.submittedAt': { $ne: null } })
    .sort({ 'verification.submittedAt': -1 })
    .limit(100)
    .lean();
  res.json({ success: true, suppliers });
}));

router.patch('/admin/:id', requireRole('admin'), handle(async (req, res) => {
  const status = clean(req.body?.status, 20);
  const note = clean(req.body?.note, 500);
  if (!['under_review', 'verified', 'rejected'].includes(status)) return fail(res, 400, 'Choose a valid status.');
  if (status === 'verified' && !note) return fail(res, 400, 'Write what you checked before approving.');
  if (status === 'rejected' && !note) return fail(res, 400, 'Give a reason for rejecting.');
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Submission not found.');

  const supplier = await Supplier.findById(req.params.id);
  if (!supplier?.verification?.submittedAt) return fail(res, 404, 'Submission not found.');
  // The supplier may have changed their details since the admin opened the list.
  if (supplier.verification.submittedAt.toISOString() !== req.body.submittedAt) {
    return fail(res, 409, 'This submission changed. Reload and review it again.');
  }

  supplier.verificationStatus = status;
  supplier.verificationEvidence = status === 'verified' ? note : '';
  supplier.verification.reviewNote = note;
  supplier.verification.reviewedBy = req.user._id;
  supplier.verification.reviewedAt = new Date();
  if (status === 'verified') supplier.isActive = true;
  await supplier.save();
  await recordAuditEvent({
    eventType: 'supplier.verification_reviewed',
    user: req.user,
    targetType: 'Supplier',
    targetId: supplier._id,
    summary: `Supplier "${supplier.companyName}" verification set to ${status}.`,
  });
  if (status !== 'under_review') {
  await Product.updateMany(
    { supplierId: supplier._id },
    { supplierName: supplier.companyName, approvedForPublication: status === 'verified' }
  );
}
  return res.json({ success: true, supplier });
}));

export default router;