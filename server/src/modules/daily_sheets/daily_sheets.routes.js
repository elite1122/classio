/**
 * Daily Sheets Routes
 */
const express = require('express');
const router = express.Router();
const dailySheetsController = require('./daily_sheets.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Staff with Owner, Cashier, or Kitchen roles can manage daily sheets
router.post('/', authenticate, authorize(['Owner', 'Cashier', 'Kitchen']), dailySheetsController.saveDailySheet);
router.get('/', authenticate, authorize(['Owner', 'Cashier', 'Kitchen']), dailySheetsController.listDailySheets);
router.get('/:id', authenticate, authorize(['Owner', 'Cashier', 'Kitchen']), dailySheetsController.getDailySheetById);
router.delete('/:id', authenticate, authorize(['Owner', 'Cashier']), dailySheetsController.deleteDailySheet);

module.exports = router;
