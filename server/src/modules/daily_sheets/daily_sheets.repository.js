/**
 * Daily Sheets Repository (Native MongoDB Driver with In-Memory fallback)
 * Stores OCR-parsed or manually recorded Kitchen Output & Leftovers and Bazar Inventory sheets
 */
const { getDB, getConnectionState } = require('../../config/db');

let inMemoryDailySheets = [];

async function saveDailySheet(sheetDoc) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const existing = await db.collection('daily_sheets').findOne({ id: sheetDoc.id });
    if (existing) {
      await db.collection('daily_sheets').updateOne(
        { id: sheetDoc.id },
        { $set: { ...sheetDoc, updatedAt: new Date().toISOString() } }
      );
    } else {
      await db.collection('daily_sheets').insertOne(sheetDoc);
    }
    return sheetDoc;
  }

  const idx = inMemoryDailySheets.findIndex((s) => s.id === sheetDoc.id);
  if (idx >= 0) {
    inMemoryDailySheets[idx] = { ...sheetDoc, updatedAt: new Date().toISOString() };
  } else {
    inMemoryDailySheets.push(sheetDoc);
  }
  return sheetDoc;
}

async function listDailySheets(filters = {}) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const query = {};
    if (filters.sheetType) query.sheetType = filters.sheetType;
    if (filters.date) query.date = filters.date;
    return await db.collection('daily_sheets').find(query).sort({ createdAt: -1 }).limit(100).toArray();
  }

  let result = [...inMemoryDailySheets];
  if (filters.sheetType) {
    result = result.filter((s) => s.sheetType === filters.sheetType);
  }
  if (filters.date) {
    result = result.filter((s) => s.date === filters.date);
  }
  return result.reverse();
}

async function getDailySheetById(id) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('daily_sheets').findOne({ id });
  }
  return inMemoryDailySheets.find((s) => s.id === id) || null;
}

async function deleteDailySheetById(id) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const res = await db.collection('daily_sheets').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const idx = inMemoryDailySheets.findIndex((s) => s.id === id);
  if (idx >= 0) {
    inMemoryDailySheets.splice(idx, 1);
    return true;
  }
  return false;
}

module.exports = {
  saveDailySheet,
  listDailySheets,
  getDailySheetById,
  deleteDailySheetById,
};
