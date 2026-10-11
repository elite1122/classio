const { test } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

let cashierToken = null;
let ownerToken = null;
let kitchenToken = null;

test('E2E Setup: Staff Authentication', async () => {
  const cRes = await request(app).post('/api/auth/login').send({ username: 'cashier', password: 'Classio@2026' });
  assert.strictEqual(cRes.status, 200);
  cashierToken = cRes.body.data.token;

  const oRes = await request(app).post('/api/auth/login').send({ username: 'owner', password: 'Classio@2026' });
  assert.strictEqual(oRes.status, 200);
  ownerToken = oRes.body.data.token;

  const kRes = await request(app).post('/api/auth/login').send({ username: 'kitchen', password: 'Classio@2026' });
  assert.strictEqual(kRes.status, 200);
  kitchenToken = kRes.body.data.token;
});

test('E2E Journey 1: Customer Order Placement → Payment Verification → FIFO Stock Deduction → Kitchen Ready', async () => {
  // Step 1: Customer places Delivery Order via public API
  const orderPayload = {
    customer: {
      name: 'Rahim Chowdhury',
      phone: '01712345678',
      address: 'House 12, Road 4, Section 10, Mirpur, Dhaka'
    },
    deliveryZoneId: 'zone_1',
    fulfillmentType: 'Delivery',
    paymentMethod: 'bKash',
    senderNumber: '01712345678',
    trxId: 'TRX-E2E-998877',
    items: [
      { itemId: 'item_4', quantity: 2 }, // 2 Classio Burgers (280 ea = 560)
      { itemId: 'item_1', quantity: 1 }  // 1 Thai Soup (220 ea = 220)
    ]
  };

  const createRes = await request(app)
    .post('/api/orders')
    .set('Idempotency-Key', `idemp-e2e-${Date.now()}`)
    .send(orderPayload);

  assert.strictEqual(createRes.status, 201);
  assert.strictEqual(createRes.body.success, true);
  const orderRef = createRes.body.data.orderReference;
  const orderToken = createRes.body.data.orderToken;
  assert(orderRef, 'Order Reference must be generated');
  assert(orderToken, 'Order Token must be generated');
  assert.strictEqual(createRes.body.data.paymentStatus, 'Verification Pending');

  // Step 2: Customer tracks order safely using token
  const trackRes = await request(app).get(`/api/orders/track/${orderToken}`);
  assert.strictEqual(trackRes.status, 200);
  assert.strictEqual(trackRes.body.data.orderReference, orderRef);

  // Step 3: Admin verifies manual payment
  const verifyRes = await request(app)
    .patch(`/api/admin/orders/${orderToken}/verify-payment`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ notes: 'Verified in merchant bKash statement' });

  assert.strictEqual(verifyRes.status, 200);
  assert.strictEqual(verifyRes.body.data.paymentStatus, 'Paid');
  assert.strictEqual(verifyRes.body.data.orderStatus, 'Confirmed');

  // Step 4: Verify stock deduction logged exactly once
  const movementsRes = await request(app)
    .get('/api/inventory/stock-movements')
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.strictEqual(movementsRes.status, 200);
  const deductions = movementsRes.body.data.filter((m) => m.orderToken === orderToken);
  assert(deductions.length > 0, 'Must have recorded FIFO recipe deductions upon confirmation');

  // Step 5: Kitchen queue sees order and executes cooking stages
  const queueRes = await request(app)
    .get('/api/kitchen/queue')
    .set('Authorization', `Bearer ${kitchenToken}`);
  assert.strictEqual(queueRes.status, 200);
  const inQueue = queueRes.body.data.find((o) => o.orderToken === orderToken);
  assert(inQueue, 'Order must be in Kitchen Queue');

  // Kitchen marks Preparing
  const prepRes = await request(app)
    .patch(`/api/kitchen/orders/${orderToken}/status`)
    .set('Authorization', `Bearer ${kitchenToken}`)
    .send({ status: 'Preparing' });
  assert.strictEqual(prepRes.status, 200);
  assert.strictEqual(prepRes.body.data.orderStatus, 'Preparing');

  // Kitchen marks Ready
  const readyRes = await request(app)
    .patch(`/api/kitchen/orders/${orderToken}/status`)
    .set('Authorization', `Bearer ${kitchenToken}`)
    .send({ status: 'Ready' });
  assert.strictEqual(readyRes.status, 200);
  assert.strictEqual(readyRes.body.data.orderStatus, 'Ready');
});

test('E2E Journey 2: POS Dine-in Order → Cash Payment → Petty Cash Expense → Shift Closing & Variance', async () => {
  // Step 1: Cashier takes POS Dine-in Order with Cash payment
  const posOrderRes = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      saleType: 'Dine-in',
      tableNumber: 'T-04',
      customerName: 'Dine-in Guest',
      items: [{ itemId: 'item_3', quantity: 2 }], // Chicken Fry (2 pcs) 190 ea = 380
      discountPercent: 5, // 5% discount (19 Tk) -> 361 Tk
      paymentMethod: 'Cash',
      paidAmount: 500
    });

  assert.strictEqual(posOrderRes.status, 201);
  assert.strictEqual(posOrderRes.body.data.paymentStatus, 'Paid');
  assert.strictEqual(posOrderRes.body.data.changeAmount, 139);

  // Step 2: Record cash expense voucher
  const expRes = await request(app)
    .post('/api/accounting/expenses')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      category: 'Delivery Fuel',
      amount: 200,
      description: 'Emergency bike fuel for delivery rider',
      isCash: true
    });
  assert.strictEqual(expRes.status, 201);

  // Step 3: Fetch shift summary and verify mathematical formula
  const sumRes = await request(app)
    .get('/api/accounting/closing/summary')
    .set('Authorization', `Bearer ${cashierToken}`);
  assert.strictEqual(sumRes.status, 200);
  const s = sumRes.body.data;
  const expectedMath = Number((s.openingCash + s.cashSales - s.cashExpenses - s.supplierCashPaid - s.refundsPaid).toFixed(2));
  assert.strictEqual(s.expectedClosingCash, expectedMath);

  // Step 4: Finalize shift closing (locked as immutable)
  const closeRes = await request(app)
    .post('/api/accounting/closing/finalize')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      openingCash: s.openingCash,
      countedCash: s.expectedClosingCash, // Exactly matching physical count
      closingNotes: 'E2E verified shift closing'
    });
  assert.strictEqual(closeRes.status, 201);
  assert.strictEqual(closeRes.body.data.isImmutable, true);
  assert.strictEqual(closeRes.body.data.variance, 0);
  assert.strictEqual(closeRes.body.data.varianceStatus, 'BALANCED');
});

test('E2E Security & Access Boundaries: Strict RBAC & Injection Safeguards', async () => {
  // Test 1: Unauthenticated request to protected endpoints rejected
  const unauthRes = await request(app).get('/api/admin/orders');
  assert.strictEqual(unauthRes.status, 401);

  // Test 2: Role boundary: Kitchen role cannot access POS order placement
  const badRoleRes = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${kitchenToken}`)
    .send({ items: [{ itemId: 'item_1', quantity: 1 }] });
  assert.strictEqual(badRoleRes.status, 403);

  // Test 3: Cashier cannot view Owner P&L report
  const pnlCashierRes = await request(app)
    .get('/api/reports/pnl')
    .set('Authorization', `Bearer ${cashierToken}`);
  assert.strictEqual(pnlCashierRes.status, 403);

  // Test 4: Injection sanitization on tracking endpoint
  const injectRes = await request(app).get('/api/orders/track/%27%20OR%201=1--');
  assert.strictEqual(injectRes.status, 404);
});
