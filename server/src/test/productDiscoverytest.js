import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

// Uses demo data: no database connection is opened.
async function get(queryString) {
  const server = app.listen(0);
  try {
    const res = await fetch(`http://localhost:${server.address().port}/api/products/discover?${queryString}`);
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
}

test('returns a paginated list with dropdown options', async () => {
  const { status, body } = await get('limit=5');
  assert.equal(status, 200);
  assert.equal(body.results.length, 5);
  assert.ok(body.pagination.total > 5);
  assert.ok(body.options.originCountries.includes('India'));
});

test('combines country, price and MOQ filters', async () => {
  const { body } = await get('originCountry=india&maxPrice=1000&maxMoq=100');
  assert.ok(body.results.length > 0);
  for (const p of body.results) {
    assert.equal(p.countryOfOrigin, 'India');
    assert.ok(p.indicativePrice <= 1000 && p.minimumOrderQuantity <= 100);
  }
});

test('filters by supplier country and verification status', async () => {
  const { body } = await get('supplierCountry=India&verificationStatus=pending');
  assert.ok(body.results.length > 0);
  for (const p of body.results) {
    assert.equal(p.supplierCountry, 'India');
    assert.equal(p.supplierVerificationStatus, 'pending');
  }
});

test('sorts by price', async () => {
  const { body } = await get('sort=price_asc&limit=24');
  const prices = body.results.map((p) => p.indicativePrice).filter((v) => v !== null);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});

test('rejects bad input', async () => {
  for (const q of ['minPrice=abc', 'maxMoq=-1', 'minPrice=10&maxPrice=5', 'sort=toString']) {
    assert.equal((await get(q)).status, 400, q);
  }
});

test('no matches gives an empty list', async () => {
  const { body } = await get('originCountry=Atlantis');
  assert.deepEqual(body.results, []);
  assert.equal(body.pagination.total, 0);
});
