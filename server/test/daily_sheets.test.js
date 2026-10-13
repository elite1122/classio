const { test } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

let cashierToken = null;
let savedKitchenSheetId = null;
let savedBazarSheetId = null;

test('Daily Sheets: Log in cashier to obtain JWT', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username: 'cashier', password: 'Classio@2026' });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  cashierToken = res.body.data.token;
});

test('POST /api/daily-sheets saves a Kitchen Output sheet', async () => {
  const res = await request(app)
    .post('/api/daily-sheets')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      sheetType: 'kitchen_output',
      date: '2026-10-12',
      title: 'Daily Kitchen Output & Leftovers',
      rows: [
        { item: 'Thai Soup', quantity: 30, leftover: 2, notes: 'Fresh' },
        { item: 'Burger', quantity: 85, leftover: 3, notes: 'Hot seller' }
      ],
      summary: {
        totalOutput: 115,
        totalLeftover: 5,
        totalSold: 110,
        suggestedMathaNosto: 'Burger',
        suggestedGhumonto: 'Thai Soup'
      },
      meta: {
        shift: 'Full Day',
        hallOfFame: { mathaNosto: 'Burger', ghumonto: 'Thai Soup' }
      }
    });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert(res.body.data.id);
  savedKitchenSheetId = res.body.data.id;
});

test('POST /api/daily-sheets saves a Bazar Inventory sheet', async () => {
  const res = await request(app)
    .post('/api/daily-sheets')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      sheetType: 'bazar_inventory',
      date: '2026-10-12',
      title: 'Classio Bazar Inventory & Sell Sheet',
      rows: [
        { market: 'Daffodil Market', qty: '1 Lot', todayBill: 3000, prevDue: 0, paid: 3000 },
        { market: 'Chicken', qty: '20 Kg', todayBill: 4200, prevDue: 800, paid: 4000 }
      ],
      summary: {
        sumTodayBill: 7200,
        sumPaid: 7000,
        salesVolume: 25000,
        cashAfterExpense: 12500
      }
    });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  savedBazarSheetId = res.body.data.id;
});

test('GET /api/daily-sheets returns list of saved sheets', async () => {
  const res = await request(app)
    .get('/api/daily-sheets')
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));
  assert(res.body.data.length >= 2);
});

test('GET /api/daily-sheets/:id retrieves single sheet', async () => {
  const res = await request(app)
    .get(`/api/daily-sheets/${savedKitchenSheetId}`)
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.id, savedKitchenSheetId);
  assert.strictEqual(res.body.data.sheetType, 'kitchen_output');
});

test('DELETE /api/daily-sheets/:id deletes sheet', async () => {
  const res = await request(app)
    .delete(`/api/daily-sheets/${savedBazarSheetId}`)
    .set('Authorization', `Bearer ${cashierToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
});
