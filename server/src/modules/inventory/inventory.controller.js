/**
 * Inventory & Recipe BOM Controller
 */
const inventoryRepo = require('./inventory.repository');
const { getDB, getConnectionState } = require('../../config/db');

async function getIngredients(req, res, next) {
  try {
    const ingredients = await inventoryRepo.getIngredients();
    const withAlerts = ingredients.map((ing) => ({
      ...ing,
      isLowStock: ing.currentStock <= ing.minThreshold,
      stockStatus: ing.currentStock <= 0 ? 'OUT_OF_STOCK' : ing.currentStock <= ing.minThreshold ? 'LOW_STOCK' : 'ADEQUATE'
    }));

    return res.status(200).json({
      success: true,
      data: withAlerts
    });
  } catch (err) {
    next(err);
  }
}

async function getRecipes(req, res, next) {
  try {
    const recipes = await inventoryRepo.getRecipes();
    return res.status(200).json({
      success: true,
      data: recipes
    });
  } catch (err) {
    next(err);
  }
}

async function saveRecipe(req, res, next) {
  try {
    const { itemId, itemName, ingredients } = req.body;

    if (!itemId || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_RECIPE_PAYLOAD',
          message: 'Item ID and at least one recipe ingredient are required.'
        }
      });
    }

    const recipeDoc = {
      itemId,
      itemName: itemName || itemId,
      ingredients: ingredients.map((i) => ({
        ingredientId: i.ingredientId,
        qtyRequired: parseFloat(i.qtyRequired) || 0
      })),
      updatedAt: new Date().toISOString()
    };

    const dbState = getConnectionState();
    if (dbState.isConnected) {
      const db = getDB();
      await db.collection('recipes').updateOne(
        { itemId },
        { $set: recipeDoc },
        { upsert: true }
      );
    }

    return res.status(200).json({
      success: true,
      data: recipeDoc
    });
  } catch (err) {
    next(err);
  }
}

async function getStockMovements(req, res, next) {
  try {
    const limit = parseInt(req.query.limit, 10) || 100;
    const movements = await inventoryRepo.listStockMovements(limit);

    return res.status(200).json({
      success: true,
      data: movements
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getIngredients,
  getRecipes,
  saveRecipe,
  getStockMovements
};
