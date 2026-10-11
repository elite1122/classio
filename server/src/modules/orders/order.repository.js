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

const { ObjectId } = require('mongodb');

async function getOrderById(orderId) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    let query = { orderToken: orderId };
    if (ObjectId.isValid(orderId)) {
      query = { $or: [{ _id: new ObjectId(orderId) }, { orderRef: orderId }, { orderToken: orderId }] };
    } else {
      query = { $or: [{ orderRef: orderId }, { orderToken: orderId }, { id: orderId }] };
    }
    return await db.collection('orders').findOne(query);
  }

  return (
    Array.from(inMemoryOrders.values()).find(
      (o) => o.orderToken === orderId || o.orderRef === orderId || o.id === orderId
    ) || null
  );
}

async function updateOrder(orderId, updateFields) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    let query = { orderToken: orderId };
    if (ObjectId.isValid(orderId)) {
      query = { $or: [{ _id: new ObjectId(orderId) }, { orderRef: orderId }, { orderToken: orderId }] };
    } else {
      query = { $or: [{ orderRef: orderId }, { orderToken: orderId }, { id: orderId }] };
    }
    const result = await db
      .collection('orders')
      .findOneAndUpdate(
        query,
        { $set: { ...updateFields, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );
    return result;
  }

  const existing = await getOrderById(orderId);
  if (existing) {
    Object.assign(existing, updateFields, { updatedAt: new Date().toISOString() });
    return existing;
  }
  return null;
}

async function logAudit(actionData) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('audit_logs').insertOne({
      ...actionData,
      timestamp: new Date()
    });
  }
}

async function getOrdersWithKPIs(filter = {}) {
  const orders = await listOrders(filter, 200);

  // Compute stats
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let totalOrdersToday = 0;
  let totalRevenueToday = 0;
  let pendingVerificationCount = 0;
  let activeDineInCount = 0;

  for (const o of orders) {
    const createdAt = new Date(o.createdAt);
    const isToday = createdAt >= startOfDay;

    if (isToday) {
      totalOrdersToday++;
      if (o.paymentStatus === 'Paid') {
        totalRevenueToday += Number(o.totalAmount || 0);
      }
    }

    if (o.paymentStatus === 'Verification Pending') {
      pendingVerificationCount++;
    }

    if (o.saleType === 'Dine-in' && ['Placed', 'Confirmed', 'Preparing'].includes(o.orderStatus)) {
      activeDineInCount++;
    }
  }

  return {
    orders,
    kpis: {
      totalOrdersToday,
      totalRevenueToday,
      pendingVerificationCount,
      activeDineInCount
    }
  };
}

module.exports = {
  saveOrder,
  getOrderByToken,
  getOrderByIdempotencyKey,
  getOrderById,
  updateOrder,
  listOrders,
  logAudit,
  getOrdersWithKPIs
};

