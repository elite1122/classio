/**
 * Accounting, Expenses & Daily Closing Repository (Native MongoDB Driver)
 */
const { getDB, getConnectionState } = require('../../config/db');
const orderRepo = require('../orders/order.repository');
const suppliersRepo = require('../suppliers/suppliers.repository');

let inMemoryExpenses = [];
let inMemoryDailyClosings = [];

async function recordExpense(expenseDoc) {
  const doc = {
    ...expenseDoc,
    voucherNo: `VCH-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString()
  };

  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('cash_expenses').insertOne(doc);
    return doc;
  }

  inMemoryExpenses.push(doc);
  return doc;
}

async function listExpenses(startDate = null) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const query = {};
    if (startDate) query.createdAt = { $gte: startDate.toISOString() };
    return await db.collection('cash_expenses').find(query).sort({ createdAt: -1 }).toArray();
  }

  if (startDate) {
    return inMemoryExpenses.filter((e) => new Date(e.createdAt) >= startDate);
  }
  return inMemoryExpenses;
}

async function getDailyShiftSummary(dateStr = null) {
  const now = dateStr ? new Date(dateStr) : new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // 1. Fetch Orders for cash sales
  const allOrders = await orderRepo.listOrders({}, 500);
  let cashSales = 0;
  let digitalSales = { bKash: 0, Nagad: 0, Card: 0, Bank: 0 };

  for (const o of allOrders) {
    const createdAt = new Date(o.createdAt);
    if (createdAt >= startOfDay && o.paymentStatus === 'Paid') {
      const amount = Number(o.totalAmount || 0);
      if (o.paymentMethod === 'Cash') {
        cashSales += amount;
      } else if (digitalSales[o.paymentMethod] !== undefined) {
        digitalSales[o.paymentMethod] += amount;
      }
    }
  }

  // 2. Fetch Expenses paid in cash
  const expenses = await listExpenses(startOfDay);
  let cashExpenses = 0;
  for (const exp of expenses) {
    cashExpenses += Number(exp.amount || 0);
  }

  // 3. Fetch Supplier cash payouts
  let supplierCashPaid = 0;
  const suppliers = await suppliersRepo.getSuppliers();
  for (const sup of suppliers) {
    const ledger = await suppliersRepo.getSupplierLedger(sup.id);
    for (const tx of ledger) {
      const txTime = new Date(tx.timestamp);
      if (txTime >= startOfDay && tx.type === 'PAYMENT' && tx.isDrawerCash) {
        supplierCashPaid += Number(tx.amount || 0);
      }
    }
  }

  const openingCash = 2000; // Default drawer float in BDT (৳)
  const refundsPaid = 0;
  const expectedClosingCash = Number(
    (openingCash + cashSales - cashExpenses - supplierCashPaid - refundsPaid).toFixed(2)
  );

  return {
    openingCash,
    cashSales,
    digitalSales,
    cashExpenses,
    supplierCashPaid,
    refundsPaid,
    expectedClosingCash,
    shiftDate: startOfDay.toISOString().slice(0, 10)
  };
}

async function saveDailyClosing(closingDoc) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    await db.collection('daily_closings').insertOne(closingDoc);
    return closingDoc;
  }

  inMemoryDailyClosings.push(closingDoc);
  return closingDoc;
}

async function listDailyClosings(limit = 60) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('daily_closings').find({}).sort({ closedAt: -1 }).limit(limit).toArray();
  }
  return [...inMemoryDailyClosings].reverse().slice(0, limit);
}

module.exports = {
  recordExpense,
  listExpenses,
  getDailyShiftSummary,
  saveDailyClosing,
  listDailyClosings
};
