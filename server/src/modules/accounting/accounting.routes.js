const express = require('express');
const router = express.Router();
const accountingController = require('./accounting.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Expenses
router.post('/expenses', authenticate, authorize(['Owner', 'Cashier']), accountingController.recordExpense);
router.get('/expenses', authenticate, authorize(['Owner', 'Cashier']), accountingController.listExpenses);

// Daily closing
router.get('/closing/summary', authenticate, authorize(['Owner', 'Cashier']), accountingController.getShiftSummary);
router.post('/closing/finalize', authenticate, authorize(['Owner', 'Cashier']), accountingController.finalizeDailyClosing);
router.get('/closings', authenticate, authorize(['Owner', 'Cashier']), accountingController.listDailyClosings);

module.exports = router;
