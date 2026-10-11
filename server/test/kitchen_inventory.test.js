const { test } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

let kitchenToken = null;
let cashierToken = null;
let ownerToken = null;

test('Log in staff accounts for Kitchen & Inventory tests', async () => {
  const kRes = await request(app).post('/api/auth/login').send({ username: 'kitchen', password: 'Classio@2026' });
  assert.strictEqual(kRes.status, 200);
  kitchenToken = kRes.body.data.token;

  const cRes = await request(app).post('/api/auth/login').send({ username: 'cashier', password: 'Classio@2026' });
  assert.strictEqual(cRes.status, 200);
  cashierToken = cRes.body.data.token;

  const oRes = await request(app).post('/api/auth/login').send({ username: 'owner', password: 'Classio@2026' });
  assert.strictEqual(oRes.status, 200);
  ownerToken = oRes.body.data.token;
});

test('GET /api/kitchen/queue requires authentication', async () => {
  const res = await request(app).get('/api/kitchen/queue');
  assert.strictEqual(res.status, 401);
});

test('GET /api/kitchen/queue returns active orders with elapsed time and urgency', async () => {
  // Create a confirmed order first
  const orderRes = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      saleType: 'Dine-in',
      tableNumber: '5',
      items: [{ itemId: 'item_4', quantity: 2 }] // 2 Classio Burgers
    });
  assert.strictEqual(orderRes.status, 201);

  const res = await request(app)
    .get('/api/kitchen/queue')
    .set('Authorization', `Bearer ${kitchenToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));

  const found = res.body.data.find((o) => o.orderRef === orderRes.body.data.orderRef);
  assert(found, 'Created order must appear in kitchen queue');
  assert(typeof found.elapsedMinutes === 'number');
  assert(['NORMAL', 'WARNING', 'CRITICAL'].includes(found.urgency));
});

test('PATCH /api/kitchen/orders/:id/status updates status to Preparing and Ready', async () => {
  // 1. Create order
  const orderRes = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      saleType: 'Takeaway',
      customerName: 'KDS Test Customer',
      items: [{ itemId: 'item_1', quantity: 1 }] // Thai soup
    });
  assert.strictEqual(orderRes.status, 201);
  const orderToken = orderRes.body.data.orderToken;

  // 2. Kitchen starts cooking
  const prepRes = await request(app)
    .patch(`/api/kitchen/orders/${orderToken}/status`)
    .set('Authorization', `Bearer ${kitchenToken}`)
    .send({ status: 'Preparing' });

  assert.strictEqual(prepRes.status, 200);
  assert.strictEqual(prepRes.body.data.orderStatus, 'Preparing');

  // 3. Kitchen marks ready
  const readyRes = await request(app)
    .patch(`/api/kitchen/orders/${orderToken}/status`)
    .set('Authorization', `Bearer ${kitchenToken}`)
    .send({ status: 'Ready' });

  assert.strictEqual(readyRes.status, 200);
  assert.strictEqual(readyRes.body.data.orderStatus, 'Ready');
});

test('GET /api/inventory/ingredients returns catalog with low stock indicators', async () => {
  const res = await request(app)
    .get('/api/inventory/ingredients')
    .set('Authorization', `Bearer ${kitchenToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));
  assert(res.body.data.length >= 10);

  const chicken = res.body.data.find((i) => i.id === 'ing_chicken');
  assert(chicken);
  assert.strictEqual(chicken.unit, 'kg');
  assert(typeof chicken.isLowStock === 'boolean');
});

test('GET /api/inventory/recipes returns recipe Bills of Materials', async () => {
  const res = await request(app)
    .get('/api/inventory/recipes')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert(Array.isArray(res.body.data));

  const burgerRecipe = res.body.data.find((r) => r.itemId === 'item_4');
  assert(burgerRecipe);
  assert(Array.isArray(burgerRecipe.ingredients));
  assert(burgerRecipe.ingredients.some((i) => i.ingredientId === 'ing_bun'));
});

test('FIFO recipe deduction logs stock movements with COGS when order confirmed', async () => {
  // 1. Create order with Classio Burger
  const posRes = await request(app)
    .post('/api/pos/orders')
    .set('Authorization', `Bearer ${cashierToken}`)
    .send({
      saleType: 'Takeaway',
      customerName: 'FIFO Test',
      items: [{ itemId: 'item_4', quantity: 2 }] // 2 Burgers
    });
  assert.strictEqual(posRes.status, 201);

  // 2. Verify stock movements logged
  const movementsRes = await request(app)
    .get('/api/inventory/stock-movements')
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.strictEqual(movementsRes.status, 200);
  assert.strictEqual(movementsRes.body.success, true);
  assert(Array.isArray(movementsRes.body.data));

  const matchingMovements = movementsRes.body.data.filter(
    (m) => m.orderRef === posRes.body.data.orderRef
  );
  assert(matchingMovements.length > 0, 'Must have recorded FIFO recipe deductions');

  // Verify batch details and cost
  const bunDeduction = matchingMovements.find((m) => m.ingredientId === 'ing_bun');
  assert(bunDeduction);
  assert.strictEqual(bunDeduction.depletedQty, 2);
  assert(bunDeduction.unitCost > 0);
  assert(bunDeduction.totalCost > 0);
});
