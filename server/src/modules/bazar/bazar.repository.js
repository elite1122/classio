/**
 * Bazar / Purchasing Repository (Native MongoDB Driver)
 */
const { getDB, getConnectionState } = require('../../config/db');
const suppliersRepo = require('../suppliers/suppliers.repository');

let inMemoryBazarBills = [];

async function saveBazarBill(billDoc) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('bazar_bills').insertOne(billDoc);

    // 1. Create FIFO purchase batches for ingredients in the bill
    for (const item of billDoc.items) {
      if (item.ingredientId) {
        const batchDoc = {
          id: `batch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          batchNumber: `BAT-${Date.now().toString().slice(-6)}`,
          ingredientId: item.ingredientId,
          receivedDate: billDoc.purchaseDate || new Date().toISOString(),
          unitCost: Number(item.rate),
          originalQty: Number(item.quantity),
          remainingQty: Number(item.quantity),
          status: 'ACTIVE',
          bazarBillRef: billDoc.billRef,
          createdAt: new Date().toISOString()
        };

        await db.collection('inventory_batches').insertOne(batchDoc);

        // Increment current stock of the ingredient
        await db.collection('ingredients').updateOne(
          { id: item.ingredientId },
          { $inc: { currentStock: Number(item.quantity) }, $set: { updatedAt: new Date() } }
        );
      }
    }

    return billDoc;
  }

  // In-memory fallback
  inMemoryBazarBills.push(billDoc);
  return billDoc;
}

async function listBazarBills(limit = 100) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('bazar_bills').find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  }
  return [...inMemoryBazarBills].reverse().slice(0, limit);
}

module.exports = {
  saveBazarBill,
  listBazarBills
};
