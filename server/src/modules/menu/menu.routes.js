/**
 * Menu API Routes
 */
const express = require('express');
const { listMenuItems, listCategories, getMenuItem, updateMenuItem } = require('./menu.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

const router = express.Router();

router.get('/items', listMenuItems);
router.get('/items/:id', getMenuItem);
router.patch('/items/:id', authenticate, authorize(['Owner', 'Cashier']), updateMenuItem);
router.get('/categories', listCategories);

module.exports = router;
