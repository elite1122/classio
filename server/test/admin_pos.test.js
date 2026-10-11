const { test } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

let cashierToken = null;
let ownerToken = null;

test('POST /api/auth/login rejects invalid credentials', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username: 'cashier', password: 'WrongPassword' });

  assert.strictEqual(res.status, 401);
  assert.strictEqual(res.body.success, false);
  assert.strictEqual(res.body.error.code, 'INVALID_CREDENTIALS');
});

test('POST /api/auth/login logs in Cashier and returns JWT', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username: 'cashier', password: 'Classio@2026' });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(res.body.data.token);
  assert.strictEqual(res.body.data.user.role, 'Cashier');
  cashierToken = res.body.data.token;
});

test('POST /api/auth/login logs in Owner and returns JWT', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username: 'owner', password: 'Classio@2026' });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(res.body.data.token);
  assert.strictEqual(res.body.data.user.role, 'Owner');
  ownerToken = res.body.data.token;
});

test('POST /api/auth/register validates phone and creates new customer', async () => {
  const testPhone = `0171${Math.floor(1000000 + Math.random() * 9000000)}`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      fullName: 'Tahmid Khan',
      phone: testPhone,
      email: 'tahmid@example.com',
      password: 'password123'
    });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert(res.body.data.token);
  assert.strictEqual(res.body.data.user.role, 'Customer');
  assert.strictEqual(res.body.data.user.fullName, 'Tahmid Khan');

  // Verify login with phone number works
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({
      phone: testPhone,
      password: 'password123'
    });

  assert.strictEqual(loginRes.status, 200);
  assert.strictEqual(loginRes.body.success, true);
  assert.strictEqual(loginRes.body.data.user.role, 'Customer');
});

test('POST /api/auth/register rejects invalid phone number', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      fullName: 'Invalid User',
      phone: '12345',
      password: 'password123'
    });

  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.success, false);
  assert.strictEqual(res.body.error.code, 'INVALID_PHONE');
});

test('GET /api/auth/me returns current session user', async () => {
  const res = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.user.username, 'cashier');
});

test('POST /api/pos/orders requires authentication', async () => {
  const res = await request(app)
    .post('/api/pos/orders')
    .send({ saleType: 'Dine-in', tableNumber: '1', items: [{ itemId: 'item_1', quantity: 1 }] });

  assert.strictEqual(res.status, 401);
  assert.strictEqual(res.body.success, false);
});

test('POST /api/pos/orders rejects cashier discount exceeding limit', async () => {
  const res = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      saleType: 'Dine-in',
      tableNumber: '4',
      items: [{ itemId: 'item_4', quantity: 1 }], // 280
      discountPercent: 15 // Limit is 5%
    });

  assert.strictEqual(res.status, 422);
  assert.strictEqual(res.body.success, false);
  assert.strictEqual(res.body.error.code, 'CASHIER_DISCOUNT_LIMIT_EXCEEDED');
});

test('POST /api/pos/orders successfully creates a Dine-in POS order', async () => {
  const res = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      saleType: 'Dine-in',
      tableNumber: '3',
      customerName: 'Walk-in Table 3',
      items: [
        { itemId: 'item_1', quantity: 1 }, // Thai Soup @ 220
        { itemId: 'item_2', quantity: 1 } // Wonton @ 180
      ],
      discountPercent: 5, // 5% of 400 = 20
      paymentMethod: 'Cash',
      paidAmount: 500
    });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.subtotal, 400);
  assert.strictEqual(res.body.data.discountAmount, 20);
  assert.strictEqual(res.body.data.totalAmount, 380);
  assert.strictEqual(res.body.data.paidAmount, 500);
  assert.strictEqual(res.body.data.changeAmount, 120);
  assert.strictEqual(res.body.data.orderStatus, 'Confirmed');
  assert.strictEqual(res.body.data.paymentStatus, 'Paid');
  assert.strictEqual(res.body.data.tableNumber, '3');
});

test('GET /api/admin/orders returns orders and KPI stats', async () => {
  const res = await request(app)
    .get('/api/admin/orders')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data.orders));
  assert(res.body.data.kpis);
  assert(typeof res.body.data.kpis.totalOrdersToday === 'number');
});

test('PATCH /api/admin/orders/:id/verify-payment confirms online payment', async () => {
  // 1. Create online order with Verification Pending
  const orderRes = await request(app)
    .post('/api/orders')
    .send({
      fulfillmentType: 'Takeaway',
      customer: { name: 'Sabbir Hossain', phone: '01799887766' },
      items: [{ itemId: 'item_1', quantity: 1 }],
      paymentMethod: 'bKash',
      trxId: 'TRX998811'
    });
  assert.strictEqual(orderRes.status, 201);
  const orderToken = orderRes.body.data.orderToken;

  // 2. Cashier verifies payment
  const verifyRes = await request(app)
    .patch(`/api/admin/orders/${orderToken}/verify-payment`)
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({ notes: 'bKash merchant statement verified' });

  assert.strictEqual(verifyRes.status, 200);
  assert.strictEqual(verifyRes.body.success, true);
  assert.strictEqual(verifyRes.body.data.paymentStatus, 'Paid');
  assert.strictEqual(verifyRes.body.data.orderStatus, 'Confirmed');
});

test('PATCH /api/admin/orders/:id/reject-payment rejects invalid TrxID and cancels order', async () => {
  // 1. Create online order
  const orderRes = await request(app)
    .post('/api/orders')
    .send({
      fulfillmentType: 'Takeaway',
      customer: { name: 'Fake Trx Customer', phone: '01899887766' },
      items: [{ itemId: 'item_2', quantity: 1 }],
      paymentMethod: 'Nagad',
      trxId: 'FAKE_TRX_123'
    });
  assert.strictEqual(orderRes.status, 201);
  const orderToken = orderRes.body.data.orderToken;

  // 2. Cashier rejects with reason
  const rejectRes = await request(app)
    .patch(`/api/admin/orders/${orderToken}/reject-payment`)
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({ reason: 'Nagad TrxID not found in merchant balance log' });

  assert.strictEqual(rejectRes.status, 200);
  assert.strictEqual(rejectRes.body.success, true);
  assert.strictEqual(rejectRes.body.data.paymentStatus, 'Rejected');
  assert.strictEqual(rejectRes.body.data.orderStatus, 'Cancelled');
  assert.strictEqual(rejectRes.body.data.rejectionReason, 'Nagad TrxID not found in merchant balance log');
});

test('PATCH /api/menu/items/:id allows Cashier to update product price and name', async () => {
  const res = await request(app)
    .patch('/api/menu/items/item_1')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      name: { bn: 'থাই স্যুপ স্পেশাল', en: 'Special Thai Soup' },
      basePrice: 230
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.basePrice, 230);
  assert.strictEqual(res.body.data.name.en, 'Special Thai Soup');
  assert.strictEqual(res.body.data.name.bn, 'থাই স্যুপ স্পেশাল');
});

test('PATCH /api/menu/items/:id allows Owner to update product price and name', async () => {
  const res = await request(app)
    .patch('/api/menu/items/item_1')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: { bn: 'থাই স্যুপ', en: 'Thai Soup' },
      basePrice: 220
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.basePrice, 220);
  assert.strictEqual(res.body.data.name.en, 'Thai Soup');
});

test('PATCH /api/menu/items/:id rejects invalid price or unauthenticated access', async () => {
  // Unauthenticated
  const unauthRes = await request(app)
    .patch('/api/menu/items/item_1')
    .send({ basePrice: 250 });
  assert.strictEqual(unauthRes.status, 401);

  // Negative price
  const negPriceRes = await request(app)
    .patch('/api/menu/items/item_1')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({ basePrice: -50 });
  assert.strictEqual(negPriceRes.status, 400);
  assert.strictEqual(negPriceRes.body.error.code, 'INVALID_PRICE');
});

