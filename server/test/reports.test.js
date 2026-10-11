const { test } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

let cashierToken = null;
let ownerToken = null;

test('Log in staff accounts for Reports & Analytics tests', async () => {
  const cRes = await request(app).post('/api/auth/login').send({ username: 'cashier', password: 'Classio@2026' });
  assert.strictEqual(cRes.status, 200);
  cashierToken = cRes.body.data.token;

  const oRes = await request(app).post('/api/auth/login').send({ username: 'owner', password: 'Classio@2026' });
  assert.strictEqual(oRes.status, 200);
  ownerToken = oRes.body.data.token;
});

test('GET /api/reports/sales requires authentication', async () => {
  const res = await request(app).get('/api/reports/sales');
  assert.strictEqual(res.status, 401);
});

test('GET /api/reports/sales returns sales metrics and breakdowns for daily period', async () => {
  const res = await request(app)
    .get('/api/reports/sales?period=daily')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.period, 'daily');
  assert(res.body.data.label);

  const sales = res.body.data.sales;
  assert(typeof sales.totalOrdersCount === 'number');
  assert(typeof sales.grossSales === 'number');
  assert(typeof sales.netSales === 'number');
  assert(typeof sales.averageOrderValue === 'number');

  // Verify channels
  assert(sales.saleTypeBreakdown['Dine-in']);
  assert(sales.saleTypeBreakdown['Takeaway']);
  assert(sales.saleTypeBreakdown['Delivery']);

  // Verify payment methods
  assert(typeof sales.paymentMethodBreakdown.Cash === 'number');
  assert(typeof sales.paymentMethodBreakdown.bKash === 'number');

  // Verify purchasing & variances metadata
  assert(res.body.data.purchasing);
  assert(res.body.data.variances);
});

test('GET /api/reports/sales supports monthly and yearly date boundaries', async () => {
  const mRes = await request(app)
    .get('/api/reports/sales?period=monthly')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(mRes.status, 200);
  assert.strictEqual(mRes.body.data.period, 'monthly');

  const yRes = await request(app)
    .get('/api/reports/sales?period=yearly')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(yRes.status, 200);
  assert.strictEqual(yRes.body.data.period, 'yearly');
});

test('GET /api/reports/pnl enforces RBAC (rejects Cashier, allows Owner)', async () => {
  // Cashier attempt should be 403 Forbidden
  const cashRes = await request(app)
    .get('/api/reports/pnl')
    .set('Authorization', `Bearer ${cashierToken}`);
  assert.strictEqual(cashRes.status, 403);

  // Owner attempt should succeed
  const ownRes = await request(app)
    .get('/api/reports/pnl')
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.strictEqual(ownRes.status, 200);
  assert.strictEqual(ownRes.body.success, true);

  const pnl = ownRes.body.data.pnl;
  assert(typeof pnl.revenue.netSales === 'number');
  assert(typeof pnl.costOfGoodsSold.totalCOGS === 'number');
  assert(typeof pnl.grossProfit === 'number');
  assert(typeof pnl.operatingExpenses.total === 'number');
  assert(typeof pnl.operatingNetProfit === 'number');

  // Mathematical integrity: grossProfit = netSales - COGS
  const expectedGrossProfit = Number((pnl.revenue.netSales - pnl.costOfGoodsSold.totalCOGS).toFixed(2));
  assert.strictEqual(pnl.grossProfit, expectedGrossProfit);

  // Disclosures present
  assert(Array.isArray(pnl.disclosures));
  assert(pnl.disclosures.length > 0);
});

test('GET /api/reports/inventory-valuation returns asset valuation across active batches', async () => {
  const res = await request(app)
    .get('/api/reports/inventory-valuation')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(typeof res.body.data.totalValuation === 'number');
  assert(Array.isArray(res.body.data.byIngredient));
});

test('GET /api/reports/export-csv returns downloadable CSV stream with headers', async () => {
  const res = await request(app)
    .get('/api/reports/export-csv?type=sales&period=daily')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.headers['content-type'], 'text/csv; charset=utf-8');
  assert(res.headers['content-disposition'].includes('.csv'));
  assert(res.text.includes('Classio Restaurant Sales Report'));
  assert(res.text.includes('Gross Sales (BDT)'));
});
