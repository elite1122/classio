const express = require('express');
const router = express.Router();
const posController = require('./pos.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Staff POS order entry (Owner or Cashier)
router.post('/orders', authenticate, authorize(['Owner', 'Cashier']), posController.createPosOrder);

module.exports = router;
