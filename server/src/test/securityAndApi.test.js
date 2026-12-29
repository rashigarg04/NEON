import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { stripPII } from '../services/aiGatewayService.js';
import { escapeCsvCell, toCsv } from '../services/reportService.js';
import { isValidIntlPhone } from '../models/Address.js';

async function request(path, options = {}) {
  const server = app.listen(0);
  try {
    const url = `http://127.0.0.1:${server.address().port}${path}`;
    const res = await fetch(url, options);
    let body = null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      body = await res.json();
    } else {
      body = await res.text();
    }
    return { status: res.status, headers: res.headers, body };
  } finally {
    server.close();
  }
}

test('security headers are present and X-Powered-By is disabled', async () => {
  const res = await request('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(
    res.headers.get('content-security-policy'),
    "default-src 'self'; frame-ancestors 'none'"
  );
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('AI PII redaction and CSV formula injection escaping work', () => {
  assert.equal(
    stripPII('Email buyer@company.com or call +91 9876543210'),
    'Email [redacted-email] or call [redacted-phone]'
  );
  assert.equal(escapeCsvCell('=cmd|calc'), "'=cmd|calc");
  assert.equal(escapeCsvCell('+SUM(A1:A2)'), "'+SUM(A1:A2)");
  const csv = toCsv(
    [{ key: 'a', label: 'Company' }, { key: 'b', label: 'Formula' }],
    [{ a: 'NEON, Inc.', b: '=1+1' }]
  );
  assert.equal(csv, 'Company,Formula\r\n"NEON, Inc.",\'=1+1');
});

test('international phone validation accepts valid E.164 and rejects invalid strings', () => {
  assert.equal(isValidIntlPhone('+91 9876543210'), true);
  assert.equal(isValidIntlPhone('+491701234567'), true);
  assert.equal(isValidIntlPhone('invalid-phone'), false);
});

test('public marketplace endpoints return 200 with expected structures', async () => {
  const endpoints = [
    '/api/categories',
    '/api/products/search?q=8413',
    '/api/products/featured',
    '/api/products/popular',
    '/api/products/trending',
    '/api/products/new-arrivals',
    '/api/products/recommended?category=Industrial',
    '/api/currency/rates',
    '/api/ai/status',
    '/api/ai/insights/product/industrial-centrifugal-water-pump-ss304',
    '/api/ai/insights/supplier/fluid-systems-export-works',
  ];

  for (const ep of endpoints) {
    const res = await request(ep);
    assert.equal(res.status, 200, `Expected 200 for ${ep}`);
    assert.equal(res.body.success, true, `Expected success: true for ${ep}`);
  }
});

test('validation and nonexistent resources return 400 and 404', async () => {
  const emptyAi = await request('/api/ai/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '' }),
  });
  assert.equal(emptyAi.status, 400);

  const missingProduct = await request('/api/products/does-not-exist-999');
  assert.equal(missingProduct.status, 404);

  const missingCategory = await request('/api/categories/does-not-exist-999');
  assert.equal(missingCategory.status, 404);

  const missingSupplier = await request('/api/suppliers/does-not-exist-999');
  assert.equal(missingSupplier.status, 404);
});

test('protected endpoints reject unauthenticated requests with 401', async () => {
  const protectedRoutes = [
    ['GET', '/api/auth/me'],
    ['GET', '/api/verification/mine'],
    ['GET', '/api/documents/mine'],
    ['GET', '/api/documents/507f1f77bcf86cd799439011/file'],
    ['GET', '/api/dashboard'],
    ['POST', '/api/enquiries'],
    ['GET', '/api/my-enquiries'],
    ['GET', '/api/orders'],
    ['GET', '/api/trade-documents/order/507f1f77bcf86cd799439011'],
    ['GET', '/api/shipments/order/507f1f77bcf86cd799439011'],
    ['GET', '/api/compliance/order/507f1f77bcf86cd799439011'],
    ['GET', '/api/quotations/enquiry/507f1f77bcf86cd799439011'],
    ['GET', '/api/notifications'],
    ['GET', '/api/notifications/preferences'],
    ['GET', '/api/organizations/mine'],
    ['GET', '/api/analytics/buyer'],
    ['GET', '/api/analytics/supplier'],
    ['GET', '/api/analytics/admin'],
    ['GET', '/api/reports/orders'],
    ['GET', '/api/audit-logs'],
    ['GET', '/api/admin/overview'],
  ];

  for (const [method, ep] of protectedRoutes) {
    const res = await request(ep, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'POST' ? '{}' : undefined,
    });
    assert.equal(res.status, 401, `Expected 401 for ${method} ${ep}`);
  }
});
