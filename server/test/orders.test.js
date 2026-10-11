const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

test('GET /api/menu/items returns authentic dishes with prices', async () => {
  const res = await request(app).get('/api/menu/items');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));
  assert(res.body.data.length >= 17, 'Should have at least 17 authentic items');

  const thaiSoup = res.body.data.find((i) => i.id === 'item_1');
  assert(thaiSoup, 'Thai Soup should be present');
  assert.strictEqual(thaiSoup.basePrice, 220);
});

test('GET /api/delivery-zones returns configured zones with fixed fees', async () => {
  const res = await request(app).get('/api/delivery-zones');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));
  const mirpur10 = res.body.data.find((z) => z.id === 'zone_1');
  assert(mirpur10);
  assert.strictEqual(mirpur10.fee, 50);
});

test('POST /api/orders validates customer phone and address for delivery', async () => {
  const invalidOrder = {
    fulfillmentType: 'Delivery',
    customer: {
      name: 'A', // too short
      phone: '12345' // invalid BD mobile
    },
    items: []
  };

  const res = await request(app).post('/api/orders').send(invalidOrder);
  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.success, false);
  assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
});

test('POST /api/orders recalculates price and snapshots delivery fee on server', async () => {
  const validOrder = {
    fulfillmentType: 'Delivery',
    deliveryZoneId: 'zone_1', // Fee: ৳50
    customer: {
      name: 'Tanvir Ahmed',
      phone: '01712345678',
      address: 'House 12, Road 4, Mirpur-10'
    },
    items: [
      { itemId: 'item_1', quantity: 1 }, // Thai Soup @ ৳220
      { itemId: 'item_4', quantity: 2 }  // Burger @ ৳280 x 2 = ৳560
    ],
    paymentMethod: 'bKash',
    trxId: '8A72B9XQ1',
    // Client attempts to tamper with total
    totalAmount: 10
  };

  const res = await request(app).post('/api/orders').send(validOrder);
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);

  // Subtotal = 220 + (280 * 2) = 780
  assert.strictEqual(res.body.data.subtotal, 780);
  // Delivery fee = 50
  assert.strictEqual(res.body.data.deliveryFee, 50);
  // Total = 830 (client's tampered 10 ignored!)
  assert.strictEqual(res.body.data.totalAmount, 830);

  // States are separate
  assert.strictEqual(res.body.data.orderStatus, 'Placed');
  assert.strictEqual(res.body.data.paymentStatus, 'Verification Pending');

  // Unguessable token returned
  assert(res.body.data.orderToken);
  assert.strictEqual(typeof res.body.data.orderToken, 'string');
});

test('POST /api/orders respects idempotency key and prevents duplicate orders', async () => {
  const idempotencyKey = 'test-idempotency-' + Date.now();
  const orderPayload = {
    fulfillmentType: 'Takeaway',
    customer: {
      name: 'Kashif Khan',
      phone: '01811223344'
    },
    items: [{ itemId: 'item_3', quantity: 1 }], // Chicken fry @ ৳190
    paymentMethod: 'Cash'
  };

  // First submission
  const res1 = await request(app)
    .post('/api/orders')
    .set('Idempotency-Key', idempotencyKey)
    .send(orderPayload);
  assert.strictEqual(res1.status, 201);
  const token1 = res1.body.data.orderToken;

  // Second submission with exact same key
  const res2 = await request(app)
    .post('/api/orders')
    .set('Idempotency-Key', idempotencyKey)
    .send(orderPayload);
  assert.strictEqual(res2.status, 200); // 200 OK idempotent return
  assert.strictEqual(res2.body.data.orderToken, token1, 'Must return same order');
});

test('GET /api/orders/track/:token retrieves order details safely', async () => {
  // Create an order first
  const orderPayload = {
    fulfillmentType: 'Takeaway',
    customer: {
      name: 'Rashedul',
      phone: '01911223344'
    },
    items: [{ itemId: 'item_1', quantity: 2 }], // Thai soup @ 220 x 2 = 440
    paymentMethod: 'Cash'
  };

  const createRes = await request(app).post('/api/orders').send(orderPayload);
  const token = createRes.body.data.orderToken;

  // Track with token
  const trackRes = await request(app).get(`/api/orders/track/${token}`);
  assert.strictEqual(trackRes.status, 200);
  assert.strictEqual(trackRes.body.data.orderToken, token);
  assert.strictEqual(trackRes.body.data.totalAmount, 440);

  // Track with invalid token
  const invalidRes = await request(app).get('/api/orders/track/non-existent-token-1234');
  assert.strictEqual(invalidRes.status, 404);
  assert.strictEqual(invalidRes.body.error.code, 'ORDER_NOT_FOUND');
});
