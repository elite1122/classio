/**
 * Menu Controller
 */
const menuRepo = require('./menu.repository');

async function listMenuItems(req, res, next) {
  try {
    const { category } = req.query;
    const items = await menuRepo.getMenuItems(category);
    res.status(200).json({
      success: true,
      data: items,
      count: items.length
    });
  } catch (err) {
    next(err);
  }
}

async function listCategories(req, res, next) {
  try {
    const categories = await menuRepo.getCategories();
    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (err) {
    next(err);
  }
}

async function getMenuItem(req, res, next) {
  try {
    const { id } = req.params;
    const item = await menuRepo.getMenuItemById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Menu item not found.' }
      });
    }
    res.status(200).json({
      success: true,
      data: item
    });
  } catch (err) {
    next(err);
  }
}

async function updateMenuItem(req, res, next) {
  try {
    const { id } = req.params;
    const { name, basePrice, description, isAvailable } = req.body;

    const existingItem = await menuRepo.getMenuItemById(id);
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Menu item not found.' }
      });
    }

    const updates = {};

    if (name !== undefined) {
      if (typeof name === 'object' && name !== null) {
        updates.name = {
          bn: name.bn !== undefined ? String(name.bn).trim() : existingItem.name?.bn,
          en: name.en !== undefined ? String(name.en).trim() : existingItem.name?.en
        };
      } else if (typeof name === 'string' && name.trim()) {
        updates.name = {
          bn: name.trim(),
          en: name.trim()
        };
      }
    }

    if (basePrice !== undefined) {
      const priceNum = parseFloat(basePrice);
      if (isNaN(priceNum) || priceNum < 0) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_PRICE', message: 'Price must be a valid non-negative number.' }
        });
      }
      updates.basePrice = priceNum;
    }

    if (description !== undefined && typeof description === 'object' && description !== null) {
      updates.description = {
        bn: description.bn !== undefined ? String(description.bn).trim() : existingItem.description?.bn,
        en: description.en !== undefined ? String(description.en).trim() : existingItem.description?.en
      };
    }

    if (isAvailable !== undefined) {
      updates.isAvailable = Boolean(isAvailable);
    }

    const updated = await menuRepo.updateMenuItem(id, updates);

    // Audit logging
    try {
      const { getConnectionState, getDB } = require('../../config/db');
      if (getConnectionState().isConnected) {
        await getDB().collection('audit_logs').insertOne({
          action: 'MENU_ITEM_UPDATED',
          actor: req.user?.username || 'Unknown',
          actorRole: req.user?.role || 'Unknown',
          itemId: id,
          changes: updates,
          timestamp: new Date().toISOString()
        });
      }
    } catch (auditErr) {
      console.warn('[Audit Warning] Could not record menu update log:', auditErr.message);
    }

    res.status(200).json({
      success: true,
      data: updated,
      message: 'Product updated successfully.'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listMenuItems,
  listCategories,
  getMenuItem,
  updateMenuItem
};
