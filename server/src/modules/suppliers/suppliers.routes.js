const express = require('express');
const router = express.Router();
const suppliersController = require('./suppliers.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

router.get('/', authenticate, authorize(['Owner', 'Cashier']), suppliersController.listSuppliers);
router.post('/', authenticate, authorize(['Owner', 'Cashier']), suppliersController.createSupplier);
router.get('/:id/ledger', authenticate, authorize(['Owner', 'Cashier']), suppliersController.getSupplierLedger);
router.post('/:id/payments', authenticate, authorize(['Owner', 'Cashier']), suppliersController.disbursePayment);

module.exports = router;
