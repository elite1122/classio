const express = require('express');
const router = express.Router();
const bazarController = require('./bazar.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

router.post('/bills', authenticate, authorize(['Owner', 'Cashier']), bazarController.createBazarBill);
router.get('/bills', authenticate, authorize(['Owner', 'Cashier']), bazarController.listBazarBills);

module.exports = router;
