import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../app.js';
import { COOKIE_NAME } from '../middleware/auth.js';
import User from '../models/User.js';
import Supplier from '../models/Supplier.js';
import Product from '../models/Product.js';
import Enquiry from '../models/Enquiry.js';
import Message from '../models/Message.js';
import Order from '../models/Order.js';
import Notification from '../models/Notification.js';
import Shipment from '../models/Shipment.js';
import TradeDocument from '../models/TradeDocument.js';
import AuditLog from '../models/AuditLog.js';

process.env.JWT_SECRET ||= 'neon-test-secret-for-automated-tests';

const BUYER_ID = new mongoose.Types.ObjectId('65f000000000000000000001');
const OTHER_BUYER_ID = new mongoose.Types.ObjectId('65f000000000000000000002');
const SUPPLIER_OWNER_ID = new mongoose.Types.ObjectId('65f000000000000000000003');
const SUPPLIER_ID = new mongoose.Types.ObjectId('65f000000000000000000004');
const ADMIN_ID = new mongoose.Types.ObjectId('65f000000000000000000005');
const ORDER_ID = new mongoose.Types.ObjectId('65f000000000000000000006');
const ENQUIRY_ID = new mongoose.Types.ObjectId('65f000000000000000000007');
const NOTIF_ID = new mongoose.Types.ObjectId('65f000000000000000000008');

const USERS = {
  [String(BUYER_ID)]: {
    _id: BUYER_ID,
    name: 'Test Buyer',
    email: 'buyer@test.local',
    role: 'buyer',
  },
  [String(OTHER_BUYER_ID)]: {
    _id: OTHER_BUYER_ID,
    name: 'Other Buyer',
    email: 'other@test.local',
    role: 'buyer',
  },
  [String(SUPPLIER_OWNER_ID)]: {
    _id: SUPPLIER_OWNER_ID,
    name: 'Test Supplier',
    email: 'supplier@test.local',
    role: 'supplier',
  },
  [String(ADMIN_ID)]: {
    _id: ADMIN_ID,
    name: 'Test Admin',
    email: 'admin@test.local',
    role: 'admin',
  },
};

function authCookie(userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
  return `${COOKIE_NAME}=${token}`;
}

function leanQuery(result) {
  return {
    select() { return this; },
    sort() { return this; },
    limit() { return this; },
    lean: async () => result,
  };
}

async function request(path, options = {}) {
  const server = app.listen(0);
  try {
    const url = `http://127.0.0.1:${server.address().port}${path}`;
    const res = await fetch(url, options);
    const ct = res.headers.get('content-type') || '';
    const body = ct.includes('application/json') ? await res.json() : await res.text();
    return { status: res.status, headers: res.headers, body };
  } finally {
    server.close();
  }
}

function mockAuthLookup(t) {
  t.mock.method(User, 'findById', (id) => leanQuery(USERS[String(id)] || null));
}

test('RBAC: enforces role boundaries across buyer, supplier, and admin routes', async (t) => {
  mockAuthLookup(t);

  // Buyer cannot access admin, audit logs, or supplier dashboard
  const buyerForbidden = [
    { path: '/api/admin/overview', method: 'GET' },
    { path: '/api/audit-logs', method: 'GET' },
    { path: '/api/dashboard/products', method: 'GET' },
  ];
  for (const ep of buyerForbidden) {
    const res = await request(ep.path, {
      method: ep.method,
      headers: { Cookie: authCookie(BUYER_ID) },
    });
    assert.equal(res.status, 403, `Expected 403 for buyer on ${ep.path}`);
  }

  // Supplier cannot access admin overview or create buyer orders
  const supplierAdmin = await request('/api/admin/overview', {
    headers: { Cookie: authCookie(SUPPLIER_OWNER_ID) },
  });
  assert.equal(supplierAdmin.status, 403);

  const supplierCreateOrder = await request('/api/orders', {
    method: 'POST',
    headers: {
      Cookie: authCookie(SUPPLIER_OWNER_ID),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      productName: 'Industrial Pump',
      requestedQuantity: 10,
      destinationCountry: 'UAE',
    }),
  });
  assert.equal(supplierCreateOrder.status, 403);

  // Admin cannot use buyer/supplier-only order creation or my-enquiries, but CAN access admin overview
  const adminOrders = await request('/api/orders', {
    headers: { Cookie: authCookie(ADMIN_ID) },
  });
  assert.equal(adminOrders.status, 403);

  t.mock.method(User, 'find', () => leanQuery([]));
  t.mock.method(Product, 'find', () => leanQuery([]));
  t.mock.method(Order, 'find', () => leanQuery([]));
  t.mock.method(Shipment, 'find', () => leanQuery([]));
  t.mock.method(TradeDocument, 'find', () => leanQuery([]));
  t.mock.method(AuditLog, 'find', () => leanQuery([]));

  const adminOverview = await request('/api/admin/overview', {
    headers: { Cookie: authCookie(ADMIN_ID) },
  });
  assert.equal(adminOverview.status, 200);
  assert.equal(adminOverview.body.success, true);
});

test('E2E Order workflow: validation, creation, supplier status transitions, and IDOR protection', async (t) => {
  mockAuthLookup(t);

  const storedOrder = {
    _id: ORDER_ID,
    orderNumber: 'ORD-TEST-001',
    buyer: BUYER_ID,
    buyerName: 'Test Buyer',
    buyerEmail: 'buyer@test.local',
    supplier: SUPPLIER_ID,
    supplierName: 'Test Supplier Co',
    productName: 'Centrifugal Water Pump',
    requestedQuantity: 25,
    unit: 'Units',
    agreedUnitPrice: 450,
    currency: 'USD',
    destinationCountry: 'Germany',
    status: 'Requested',
    statusHistory: [{ status: 'Requested', note: 'Order created', updatedByRole: 'buyer' }],
    async save() {
      return this;
    },
  };

  t.mock.method(Supplier, 'findById', (id) => {
    if (String(id) === String(SUPPLIER_ID)) {
      return leanQuery({ _id: SUPPLIER_ID, owner: SUPPLIER_OWNER_ID, companyName: 'Test Supplier Co' });
    }
    return leanQuery(null);
  });
  t.mock.method(Supplier, 'findOne', (query) => {
    if (String(query?.owner) === String(SUPPLIER_OWNER_ID)) {
      return leanQuery({ _id: SUPPLIER_ID, owner: SUPPLIER_OWNER_ID, companyName: 'Test Supplier Co' });
    }
    if (String(query?._id) === String(SUPPLIER_ID)) {
      return leanQuery({ _id: SUPPLIER_ID, owner: SUPPLIER_OWNER_ID, companyName: 'Test Supplier Co' });
    }
    return leanQuery(null);
  });
  t.mock.method(AuditLog, 'create', async () => ({}));
  t.mock.method(Notification, 'findOne', () => leanQuery(null));
  t.mock.method(Notification, 'create', async () => ({}));

  // 1. Invalid quantity rejected with 400
  const badQty = await request('/api/orders', {
    method: 'POST',
    headers: { Cookie: authCookie(BUYER_ID), 'Content-Type': 'application/json' },
    body: JSON.stringify({ productName: 'Pump', requestedQuantity: 0, destinationCountry: 'Germany' }),
  });
  assert.equal(badQty.status, 400);

  // 2. Valid order creation succeeds with 201
  t.mock.method(Order, 'create', async (doc) => ({ ...storedOrder, ...doc }));
  const created = await request('/api/orders', {
    method: 'POST',
    headers: { Cookie: authCookie(BUYER_ID), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      supplierId: String(SUPPLIER_ID),
      productName: 'Centrifugal Water Pump',
      requestedQuantity: 25,
      agreedUnitPrice: 450,
      destinationCountry: 'Germany',
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.success, true);
  assert.equal(created.body.order.status, 'Requested');

  // 3. Unrelated buyer cannot access this order (IDOR check -> 404)
  t.mock.method(Order, 'findOne', (filter) => {
    const matchesBuyer = !filter.buyer || String(filter.buyer) === String(storedOrder.buyer);
    const matchesSupplier = !filter.supplier || String(filter.supplier) === String(storedOrder.supplier);
    const matchesId = !filter._id || String(filter._id) === String(storedOrder._id);
    const match = matchesBuyer && matchesSupplier && matchesId ? storedOrder : null;
    return Object.assign(Promise.resolve(match), leanQuery(match));
  });

  const otherBuyerView = await request(`/api/orders/${ORDER_ID}`, {
    headers: { Cookie: authCookie(OTHER_BUYER_ID) },
  });
  assert.equal(otherBuyerView.status, 404);

  // 4. Buyer cannot skip to Shipped (409)
  const invalidBuyerTransition = await request(`/api/orders/${ORDER_ID}/status`, {
    method: 'PATCH',
    headers: { Cookie: authCookie(BUYER_ID), 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Shipped' }),
  });
  assert.equal(invalidBuyerTransition.status, 409);

  // 5. Supplier confirms order (Requested -> Confirmed -> 200)
  const supplierConfirm = await request(`/api/orders/${ORDER_ID}/status`, {
    method: 'PATCH',
    headers: { Cookie: authCookie(SUPPLIER_OWNER_ID), 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Confirmed', note: 'Stock allocated' }),
  });
  assert.equal(supplierConfirm.status, 200);
  assert.equal(supplierConfirm.body.order.status, 'Confirmed');

  // 6. Supplier cannot jump Confirmed -> Delivered directly (409)
  const invalidSupplierJump = await request(`/api/orders/${ORDER_ID}/status`, {
    method: 'PATCH',
    headers: { Cookie: authCookie(SUPPLIER_OWNER_ID), 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Delivered' }),
  });
  assert.equal(invalidSupplierJump.status, 409);
});

test('E2E Enquiry & Notification isolation: users cannot view or mark others records', async (t) => {
  mockAuthLookup(t);

  const ownedNotif = {
    _id: NOTIF_ID,
    recipient: BUYER_ID,
    title: 'Supplier responded',
    isRead: false,
  };

  t.mock.method(Notification, 'find', () => leanQuery([ownedNotif]));
  t.mock.method(Notification, 'countDocuments', async () => 1);
  t.mock.method(Notification, 'findOneAndUpdate', (filter) => {
    const match =
      String(filter._id) === String(NOTIF_ID) &&
      String(filter.recipient) === String(BUYER_ID)
        ? { ...ownedNotif, isRead: true }
        : null;
    return leanQuery(match);
  });

  // Buyer lists own notifications
  const listRes = await request('/api/notifications', {
    headers: { Cookie: authCookie(BUYER_ID) },
  });
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.unreadCount, 1);

  // Other buyer cannot mark Buyer's notification as read
  const otherMarkRes = await request(`/api/notifications/${NOTIF_ID}/read`, {
    method: 'PATCH',
    headers: { Cookie: authCookie(OTHER_BUYER_ID) },
  });
  assert.equal(otherMarkRes.status, 404);

  // Owner can mark notification as read
  const ownerMarkRes = await request(`/api/notifications/${NOTIF_ID}/read`, {
    method: 'PATCH',
    headers: { Cookie: authCookie(BUYER_ID) },
  });
  assert.equal(ownerMarkRes.status, 200);
  assert.equal(ownerMarkRes.body.notification.isRead, true);

  // Enquiry IDOR: unrelated buyer gets 404 on another buyer's enquiry
  t.mock.method(Enquiry, 'findOne', (filter) => {
    const match =
      String(filter._id) === String(ENQUIRY_ID) &&
      String(filter.buyer) === String(BUYER_ID)
        ? { _id: ENQUIRY_ID, buyer: BUYER_ID, status: 'pending' }
        : null;
    return leanQuery(match);
  });
  t.mock.method(Message, 'countDocuments', async () => 0);

  const otherEnquiry = await request(`/api/my-enquiries/${ENQUIRY_ID}`, {
    headers: { Cookie: authCookie(OTHER_BUYER_ID) },
  });
  assert.equal(otherEnquiry.status, 404);

  const ownEnquiry = await request(`/api/my-enquiries/${ENQUIRY_ID}`, {
    headers: { Cookie: authCookie(BUYER_ID) },
  });
  assert.equal(ownEnquiry.status, 200);
  assert.equal(ownEnquiry.body.enquiry.status, 'pending');
});

test('E2E Shipments & Trade Documents: access control rejects unrelated users', async (t) => {
  mockAuthLookup(t);

  t.mock.method(Order, 'findById', () =>
    leanQuery({ _id: ORDER_ID, buyer: BUYER_ID, supplier: SUPPLIER_ID })
  );
  t.mock.method(Shipment, 'findOne', () => leanQuery(null));
  t.mock.method(TradeDocument, 'find', () => leanQuery([]));

  const otherBuyerShipment = await request(`/api/shipments/order/${ORDER_ID}`, {
    headers: { Cookie: authCookie(OTHER_BUYER_ID) },
  });
  assert.equal(otherBuyerShipment.status, 404);

  const ownBuyerShipment = await request(`/api/shipments/order/${ORDER_ID}`, {
    headers: { Cookie: authCookie(BUYER_ID) },
  });
  assert.equal(ownBuyerShipment.status, 200);

  const otherBuyerDocs = await request(`/api/trade-documents/order/${ORDER_ID}`, {
    headers: { Cookie: authCookie(OTHER_BUYER_ID) },
  });
  assert.equal(otherBuyerDocs.status, 404);

  const ownBuyerDocs = await request(`/api/trade-documents/order/${ORDER_ID}`, {
    headers: { Cookie: authCookie(BUYER_ID) },
  });
  assert.equal(ownBuyerDocs.status, 200);
});
