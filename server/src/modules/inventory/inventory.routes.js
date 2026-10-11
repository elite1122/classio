const express = require('express');
const router = express.Router();
const inventoryController = require('./inventory.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/rbac');

// Staff access (Owner, Cashier, Kitchen)
router.get('/ingredients', authenticate, authorize(['Owner', 'Cashier', 'Kitchen']), inventoryController.getIngredients);
router.get('/recipes', authenticate, authorize(['Owner', 'Cashier', 'Kitchen']), inventoryController.getRecipes);
router.post('/recipes', authenticate, authorize(['Owner']), inventoryController.saveRecipe);
router.get('/stock-movements', authenticate, authorize(['Owner', 'Cashier']), inventoryController.getStockMovements);

module.exports = router;
