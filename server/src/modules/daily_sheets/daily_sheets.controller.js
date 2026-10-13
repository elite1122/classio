/**
 * Daily Sheets Controller
 * Handles saving, retrieving, and calculating daily sheets (Kitchen Output & Bazar Inventory)
 */
const dailySheetsRepo = require('./daily_sheets.repository');

async function saveDailySheet(req, res, next) {
  try {
    const { id, sheetType, date, title, rows, summary, meta } = req.body;

    if (!sheetType || !['kitchen_output', 'bazar_inventory'].includes(sheetType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid sheetType. Must be kitchen_output or bazar_inventory',
      });
    }

    const sheetId = id || `sheet_${sheetType}_${Date.now()}`;
    const sheetDoc = {
      id: sheetId,
      sheetType,
      date: date || new Date().toISOString().split('T')[0],
      title: title || (sheetType === 'kitchen_output' ? 'Daily Kitchen Output & Leftovers' : 'Classio Bazar Inventory'),
      rows: Array.isArray(rows) ? rows : [],
      summary: summary || {},
      meta: {
        ...(meta || {}),
        createdBy: req.user ? req.user.username : 'staff',
        role: req.user ? req.user.role : 'Staff',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await dailySheetsRepo.saveDailySheet(sheetDoc);

    return res.status(201).json({
      success: true,
      data: saved,
      message: 'Daily sheet saved successfully',
    });
  } catch (error) {
    next(error);
  }
}

async function listDailySheets(req, res, next) {
  try {
    const { sheetType, date } = req.query;
    const sheets = await dailySheetsRepo.listDailySheets({ sheetType, date });
    return res.status(200).json({
      success: true,
      data: sheets,
      count: sheets.length,
    });
  } catch (error) {
    next(error);
  }
}

async function getDailySheetById(req, res, next) {
  try {
    const { id } = req.params;
    const sheet = await dailySheetsRepo.getDailySheetById(id);
    if (!sheet) {
      return res.status(404).json({
        success: false,
        error: 'Daily sheet not found',
      });
    }
    return res.status(200).json({
      success: true,
      data: sheet,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteDailySheet(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await dailySheetsRepo.deleteDailySheetById(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Daily sheet not found or already deleted',
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Daily sheet deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  saveDailySheet,
  listDailySheets,
  getDailySheetById,
  deleteDailySheet,
};
