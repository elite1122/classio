const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

test('GET / returns status 200 and API metadata', async () => {
  const res = await request(app).get('/');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.status, 'ONLINE');
  assert.strictEqual(res.body.name, 'Classio Restaurant Management API');
});

test('GET /api/health returns status 200 and health envelope', async () => {
  const res = await request(app).get('/api/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.service, 'Classio Restaurant Management API');
  assert.strictEqual(res.body.data.status, 'ONLINE');
  assert.strictEqual(res.body.data.localization.currency, 'BDT');
  assert.strictEqual(res.body.data.localization.timezone, 'Asia/Dhaka');
});

test('GET /api/unmatched-route returns structured 404 error', async () => {
  const res = await request(app).get('/api/unmatched-route');
  assert.strictEqual(res.status, 404);
  assert.strictEqual(res.body.success, false);
  assert.strictEqual(res.body.error.code, 'ROUTE_NOT_FOUND');
});
