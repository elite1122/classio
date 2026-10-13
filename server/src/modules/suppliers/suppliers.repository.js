/**
 * Supplier & Supplier Ledger Repository (Native MongoDB Driver)
 */
const { getDB, getConnectionState } = require('../../config/db');

const DEFAULT_SUPPLIERS = [
  { id: 'sup_01', name: 'Daffodil Poultry & Broiler House', phone: '01636777551', category: 'Chicken & Meat', openingBalance: 0, currentDue: 0 },
  { id: 'sup_02', name: 'Al-Madina Bakery & Buns', phone: '01811223344', category: 'Dairy & Bakery', openingBalance: 0, currentDue: 0 },
  { id: 'sup_03', name: 'Dhaka Packaging & Box Supply', phone: '01911223344', category: 'Packaging', openingBalance: 0, currentDue: 0 },
  { id: 'sup_04', name: 'Meghna Beverage Agency', phone: '01611223344', category: 'Drinks & Beverages', openingBalance: 0, currentDue: 0 }
];

let inMemorySuppliers = [...DEFAULT_SUPPLIERS];
let inMemorySupplierTransactions = [];

async function getSuppliers() {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const list = await db.collection('suppliers').find({}).toArray();
    if (list.length > 0) return list;
  }
  return inMemorySuppliers;
}

async function getSupplierById(id) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('suppliers').findOne({ id });
  }
  return inMemorySuppliers.find((s) => s.id === id) || null;
}

async function createSupplier(supplierData) {
  const newSupplier = {
    ...supplierData,
    currentDue: supplierData.openingBalance || 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('suppliers').insertOne(newSupplier);
    return newSupplier;
  }

  inMemorySuppliers.push(newSupplier);
  return newSupplier;
}

async function updateSupplierDue(supplierId, deltaAmount) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('suppliers').updateOne(
      { id: supplierId },
      { $inc: { currentDue: deltaAmount }, $set: { updatedAt: new Date() } }
    );
  } else {
    const sup = inMemorySuppliers.find((s) => s.id === supplierId);
    if (sup) sup.currentDue += deltaAmount;
  }
}

async function recordSupplierTransaction(tx) {
  const txDoc = {
    ...tx,
    timestamp: new Date().toISOString()
  };

  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('supplier_transactions').insertOne(txDoc);
  } else {
    inMemorySupplierTransactions.push(txDoc);
  }

  return txDoc;
}

async function getSupplierLedger(supplierId) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db
      .collection('supplier_transactions')
      .find({ supplierId })
      .sort({ timestamp: -1 })
      .toArray();
  }
  return inMemorySupplierTransactions
    .filter((t) => t.supplierId === supplierId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

module.exports = {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplierDue,
  recordSupplierTransaction,
  getSupplierLedger,
  DEFAULT_SUPPLIERS
};
