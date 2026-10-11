const express = require('express');
const router = express.Router();
const reportsController = require('./reports.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Sales & Channels performance
router.get('/sales', authenticate, authorize(['Owner', 'Cashier']), reportsController.getSalesSummary);

// Profit & Loss (COGS vs Net vs Expenses) — Owner restricted
router.get('/pnl', authenticate, authorize(['Owner']), reportsController.getPnLSummary);

// Inventory asset valuation
router.get('/inventory-valuation', authenticate, authorize(['Owner', 'Cashier']), reportsController.getInventoryValuation);

// CSV Export
router.get('/export-csv', authenticate, authorize(['Owner', 'Cashier']), reportsController.exportCSV);

module.exports = router;
