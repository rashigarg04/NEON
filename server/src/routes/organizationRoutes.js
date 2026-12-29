import { Router } from 'express';
import mongoose from 'mongoose';
import Organization from '../models/Organization.js';
import { requireAuth } from '../middleware/auth.js';
import { recordAuditEvent } from '../services/auditService.js';

const router = Router();
router.use(requireAuth);

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });
const clean = (val, max = 150) =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

function getUserOrgRole(org, userId) {
  if (String(org.owner) === String(userId)) return 'owner';
  const member = (org.members || []).find(
    (m) => String(m.user) === String(userId)
  );
  return member?.orgRole || null;
}

router.get(
  '/mine',
  handle(async (req, res) => {
    const [organizations, invitedOrgs] = await Promise.all([
      Organization.find({
        $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
      })
        .sort({ createdAt: -1 })
        .lean(),
      Organization.find({
        invitations: {
          $elemMatch: { email: req.user.email, status: 'pending' },
        },
      })
        .select('name country companyType invitations')
        .lean(),
    ]);

    const pendingInvitations = invitedOrgs.map((org) => {
      const inv = (org.invitations || []).find(
        (i) => i.email === req.user.email && i.status === 'pending'
      );
      return {
        organizationId: String(org._id),
        organizationName: org.name,
        country: org.country,
        orgRole: inv?.orgRole || 'member',
        invitedAt: inv?.invitedAt,
      };
    });

    return res.json({ success: true, organizations, pendingInvitations });
  })
);

router.post(
  '/',
  handle(async (req, res) => {
    const name = clean(req.body?.name, 150);
    const country = clean(req.body?.country, 100);
    const companyType = ['buyer_company', 'supplier_company', 'trading_house'].includes(
      req.body?.companyType
    )
      ? req.body.companyType
      : 'trading_house';
    const website = clean(req.body?.website, 200);

    if (!name || !country) {
      return fail(res, 400, 'Organization name and country are required.');
    }

    const org = await Organization.create({
      name,
      country,
      companyType,
      website,
      owner: req.user._id,
      members: [
        {
          user: req.user._id,
          name: req.user.name,
          email: req.user.email,
          orgRole: 'owner',
        },
      ],
    });

    await recordAuditEvent({
      eventType: 'organization.created',
      user: req.user,
      targetType: 'Organization',
      targetId: org._id,
      summary: `Created organization "${org.name}".`,
    });

    return res.status(201).json({ success: true, organization: org });
  })
);

router.post(
  '/:id/invite',
  handle(async (req, res) => {
    if (!validId(req.params.id)) return fail(res, 404, 'Organization not found.');
    const org = await Organization.findById(req.params.id);
    if (!org) return fail(res, 404, 'Organization not found.');

    const role = getUserOrgRole(org, req.user._id);
    if (!['owner', 'manager'].includes(role)) {
      return fail(res, 403, 'Only organization owners or managers can invite members.');
    }

    const email = clean(req.body?.email, 254).toLowerCase();
    const orgRole = req.body?.orgRole === 'manager' ? 'manager' : 'member';
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return fail(res, 400, 'Enter a valid email address.');
    }
    if ((org.members || []).some((m) => m.email === email)) {
      return fail(res, 409, 'This user is already an organization member.');
    }
    if (
      (org.invitations || []).some(
        (i) => i.email === email && i.status === 'pending'
      )
    ) {
      return fail(res, 409, 'A pending invitation already exists for this email.');
    }

    org.invitations.push({
      email,
      orgRole,
      status: 'pending',
      invitedBy: req.user._id,
    });
    await org.save();

    await recordAuditEvent({
      eventType: 'organization.member_invited',
      user: req.user,
      targetType: 'Organization',
      targetId: org._id,
      summary: `Invited ${email} as ${orgRole} to "${org.name}".`,
    });

    return res.status(201).json({ success: true, organization: org });
  })
);

router.post(
  '/:id/accept',
  handle(async (req, res) => {
    if (!validId(req.params.id)) return fail(res, 404, 'Organization not found.');
    const org = await Organization.findById(req.params.id);
    if (!org) return fail(res, 404, 'Organization not found.');

    const inv = (org.invitations || []).find(
      (i) => i.email === req.user.email && i.status === 'pending'
    );
    if (!inv) {
      return fail(res, 404, 'No pending invitation found for your account.');
    }

    inv.status = 'accepted';
    if (!(org.members || []).some((m) => String(m.user) === String(req.user._id))) {
      org.members.push({
        user: req.user._id,
        name: req.user.name,
        email: req.user.email,
        orgRole: inv.orgRole,
      });
    }
    await org.save();

    return res.json({ success: true, organization: org });
  })
);

router.patch(
  '/:id/members/:memberId',
  handle(async (req, res) => {
    if (!validId(req.params.id) || !validId(req.params.memberId)) {
      return fail(res, 404, 'Record not found.');
    }
    const org = await Organization.findById(req.params.id);
    if (!org) return fail(res, 404, 'Organization not found.');

    // Only the owner can change member roles, and cannot transfer ownership here.
    if (String(org.owner) !== String(req.user._id)) {
      return fail(res, 403, 'Only the organization owner can change member roles.');
    }
    if (String(req.params.memberId) === String(org.owner)) {
      return fail(res, 400, 'Organization owner role cannot be modified.');
    }

    const nextRole = req.body?.orgRole === 'manager' ? 'manager' : 'member';
    const member = (org.members || []).find(
      (m) => String(m.user) === String(req.params.memberId)
    );
    if (!member) return fail(res, 404, 'Member not found.');

    member.orgRole = nextRole;
    await org.save();

    await recordAuditEvent({
      eventType: 'organization.role_updated',
      user: req.user,
      targetType: 'Organization',
      targetId: org._id,
      summary: `Updated member role for ${member.email} to ${nextRole}.`,
    });

    return res.json({ success: true, organization: org });
  })
);

router.delete(
  '/:id/members/:memberId',
  handle(async (req, res) => {
    if (!validId(req.params.id) || !validId(req.params.memberId)) {
      return fail(res, 404, 'Record not found.');
    }
    const org = await Organization.findById(req.params.id);
    if (!org) return fail(res, 404, 'Organization not found.');

    const role = getUserOrgRole(org, req.user._id);
    if (!['owner', 'manager'].includes(role)) {
      return fail(res, 403, 'Insufficient organization permissions.');
    }
    if (String(req.params.memberId) === String(org.owner)) {
      return fail(res, 400, 'Cannot remove the organization owner.');
    }

    org.members = (org.members || []).filter(
      (m) => String(m.user) !== String(req.params.memberId)
    );
    await org.save();

    return res.json({ success: true, organization: org });
  })
);

export default router;
