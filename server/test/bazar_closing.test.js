const { test } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

let cashierToken = null;
let ownerToken = null;
let createdSupplierId = null;

test('Log in staff accounts for Purchasing, Suppliers & Accounting tests', async () => {
  const cRes = await request(app).post('/api/auth/login').send({ username: 'cashier', password: 'Classio@2026' });
  assert.strictEqual(cRes.status, 200);
  cashierToken = cRes.body.data.token;

  const oRes = await request(app).post('/api/auth/login').send({ username: 'owner', password: 'Classio@2026' });
  assert.strictEqual(oRes.status, 200);
  ownerToken = oRes.body.data.token;
});

test('GET /api/suppliers returns list of suppliers', async () => {
  const res = await request(app)
    .get('/api/suppliers')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));
  assert(res.body.data.length >= 1);
});

test('POST /api/suppliers creates new supplier with opening balance', async () => {
  const res = await request(app)
    .post('/api/suppliers')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: 'Rupali Dairy Farm',
      phone: '01799887766',
      category: 'Dairy & Cheese',
      openingBalance: 1500
    });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.name, 'Rupali Dairy Farm');
  assert.strictEqual(res.body.data.currentDue, 1500);
  createdSupplierId = res.body.data.id;
});

test('POST /api/suppliers/:id/payments disburses payment and updates balance', async () => {
  const payRes = await request(app)
    .post(`/api/suppliers/${createdSupplierId}/payments`)
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      amount: 500,
      paymentMethod: 'Cash',
      referenceNo: 'RCP-5001',
      notes: 'Weekly milk dues settlement'
    });

  assert.strictEqual(payRes.status, 200);
  assert.strictEqual(payRes.body.success, true);
  assert.strictEqual(payRes.body.data.amount, 500);
  assert.strictEqual(payRes.body.data.type, 'PAYMENT');
  assert.strictEqual(payRes.body.data.isDrawerCash, true);

  // Check ledger
  const ledgerRes = await request(app)
    .get(`/api/suppliers/${createdSupplierId}/ledger`)
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(ledgerRes.status, 200);
  assert(Array.isArray(ledgerRes.body.data.ledger));
  assert(ledgerRes.body.data.ledger.length >= 1);
  assert.strictEqual(ledgerRes.body.data.supplier.currentDue, 1000); // 1500 - 500 = 1000
});

test('POST /api/bazar/bills creates purchase bill and generates FIFO inventory batches', async () => {
  const billRes = await request(app)
    .post('/api/bazar/bills')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      supplierId: createdSupplierId,
      category: 'Dairy & Kitchen',
      purchaseDate: new Date().toISOString(),
      items: [
        {
          name: 'Mozzarella Cheese Slab',
          category: 'Dairy & Cheese',
          ingredientId: 'ing_cheese',
          quantity: 5,
          unit: 'kg',
          rate: 850
        },
        {
          name: 'Cooking Oil Drum',
          category: 'Kitchen Groceries',
          ingredientId: 'ing_oil',
          quantity: 10,
          unit: 'L',
          rate: 180
        }
      ],
      paidAmount: 2000,
      paymentMethod: 'Cash',
      notes: 'Weekly fresh stock procurement'
    });

  assert.strictEqual(billRes.status, 201);
  assert.strictEqual(billRes.body.success, true);
  assert(billRes.body.data.billRef.startsWith('BAZAR-'));
  // Total: 5 * 850 (4250) + 10 * 180 (1800) = 6050
  assert.strictEqual(billRes.body.data.totalBill, 6050);
  assert.strictEqual(billRes.body.data.paidAmount, 2000);

  // Verify bazar bills list
  const listRes = await request(app)
    .get('/api/bazar/bills')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(listRes.status, 200);
  assert(Array.isArray(listRes.body.data));
  assert(listRes.body.data.some((b) => b.billRef === billRes.body.data.billRef));
});

test('POST /api/accounting/expenses records operational cash expense voucher', async () => {
  const expRes = await request(app)
    .post('/api/accounting/expenses')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      category: 'LP Gas Cylinder',
      amount: 1450,
      description: 'Kitchen 12kg Omera gas refill',
      isCash: true
    });

  assert.strictEqual(expRes.status, 201);
  assert.strictEqual(expRes.body.success, true);
  assert(expRes.body.data.voucherNo.startsWith('VCH-'));
  assert.strictEqual(expRes.body.data.amount, 1450);

  const listRes = await request(app)
    .get('/api/accounting/expenses')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(listRes.status, 200);
  assert(Array.isArray(listRes.body.data));
  assert(listRes.body.data.some((e) => e.voucherNo === expRes.body.data.voucherNo));
});

test('GET /api/accounting/closing/summary computes mathematical shift cash formula', async () => {
  const sumRes = await request(app)
    .get('/api/accounting/closing/summary')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(sumRes.status, 200);
  assert.strictEqual(sumRes.body.success, true);
  const { openingCash, cashSales, cashExpenses, supplierCashPaid, refundsPaid, expectedClosingCash } = sumRes.body.data;

  assert(typeof openingCash === 'number');
  assert(typeof cashSales === 'number');
  assert(typeof cashExpenses === 'number');
  assert(typeof supplierCashPaid === 'number');
  assert(typeof refundsPaid === 'number');
  assert(typeof expectedClosingCash === 'number');

  // Verify formula: Expected = Opening + Sales - Expenses - SupplierPayments - Refunds
  const computed = Number((openingCash + cashSales - cashExpenses - supplierCashPaid - refundsPaid).toFixed(2));
  assert.strictEqual(expectedClosingCash, computed);
});

test('POST /api/accounting/closing/finalize locks shift cash and calculates variance', async () => {
  // First fetch current summary
  const sumRes = await request(app)
    .get('/api/accounting/closing/summary')
    .set('Authorization', `Bearer ${cashierToken}`);
  const expected = sumRes.body.data.expectedClosingCash;

  // Let physical count be 50 BDT short
  const counted = expected - 50;

  const closeRes = await request(app)
    .post('/api/accounting/closing/finalize')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      openingCash: sumRes.body.data.openingCash,
      countedCash: counted,
      closingNotes: 'Shift closing with 50 Tk coin shortage'
    });

  assert.strictEqual(closeRes.status, 201);
  assert.strictEqual(closeRes.body.success, true);
  assert.strictEqual(closeRes.body.data.isImmutable, true);
  assert.strictEqual(closeRes.body.data.variance, -50);
  assert.strictEqual(closeRes.body.data.varianceStatus, 'SHORTAGE');

  // Verify history
  const listRes = await request(app)
    .get('/api/accounting/closings')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(listRes.status, 200);
  assert(Array.isArray(listRes.body.data));
  assert(listRes.body.data.some((c) => c.closingRef === closeRes.body.data.closingRef));
});
