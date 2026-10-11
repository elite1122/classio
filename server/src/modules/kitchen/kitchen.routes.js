const express = require('express');
const router = express.Router();
const kitchenController = require('./kitchen.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Kitchen staff, Cashier, and Owner have access to KDS
router.get('/queue', authenticate, authorize(['Kitchen', 'Cashier', 'Owner']), kitchenController.getKitchenQueue);
router.patch('/orders/:orderId/status', authenticate, authorize(['Kitchen', 'Cashier', 'Owner']), kitchenController.updateKitchenStatus);

module.exports = router;
