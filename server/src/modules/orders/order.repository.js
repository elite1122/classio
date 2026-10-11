/**
 * Order Data Access Repository
 * Implements native MongoDB collection queries with in-memory persistence fallback.
 */
const { getConnectionState, getDB } = require('../../config/db');

// In-memory store used when live database credentials are not yet configured
const inMemoryOrders = new Map();
const inMemoryIdempotencyKeys = new Map();

async function saveOrder(orderDoc) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const result = await db.collection('orders').insertOne(orderDoc);
    return { ...orderDoc, _id: result.insertedId };
  }

  // In-memory fallback
  inMemoryOrders.set(orderDoc.orderToken, orderDoc);
  if (orderDoc.idempotencyKey) {
    inMemoryIdempotencyKeys.set(orderDoc.idempotencyKey, orderDoc);
  }
  return orderDoc;
}

async function getOrderByToken(orderToken) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('orders').findOne({ orderToken });
  }

  return inMemoryOrders.get(orderToken) || null;
}

async function getOrderByIdempotencyKey(idempotencyKey) {
  if (!idempotencyKey) return null;

  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('orders').findOne({ idempotencyKey });
  }

  return inMemoryIdempotencyKeys.get(idempotencyKey) || null;
}

async function listOrders(filter = {}, limit = 50) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('orders').find(filter).sort({ createdAt: -1 }).limit(limit).toArray();
  }

  return Array.from(inMemoryOrders.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit);
}

module.exports = {
  saveOrder,
  getOrderByToken,
  getOrderByIdempotencyKey,
  listOrders
};
