/**
 * Menu API Routes
 */
const express = require('express');
const { listMenuItems, listCategories, getMenuItem } = require('./menu.controller');

const router = express.Router();

router.get('/items', listMenuItems);
router.get('/items/:id', getMenuItem);
router.get('/categories', listCategories);

module.exports = router;
