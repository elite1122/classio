/**
 * Customer Orders API Routes
 */
const express = require('express');
const { createOrder, trackOrderByToken, listOrdersAdmin } = require('./order.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

const router = express.Router();

// Public customer routes
router.post('/', createOrder);
router.get('/track/:token', trackOrderByToken);

// Protected staff routes
router.get('/', authenticate, authorize(['Owner', 'Cashier']), listOrdersAdmin);

module.exports = router;
