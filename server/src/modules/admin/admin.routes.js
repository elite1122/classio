const express = require('express');
const router = express.Router();
const adminController = require('./admin.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Staff Order Management (Owner and Cashier)
router.get('/orders', authenticate, authorize(['Owner', 'Cashier']), adminController.getOrders);
router.patch('/orders/:orderId/verify-payment', authenticate, authorize(['Owner', 'Cashier']), adminController.verifyPayment);
router.patch('/orders/:orderId/reject-payment', authenticate, authorize(['Owner', 'Cashier']), adminController.rejectPayment);
router.patch('/orders/:orderId/status', authenticate, authorize(['Owner', 'Cashier', 'Kitchen']), adminController.updateStatus);

module.exports = router;
