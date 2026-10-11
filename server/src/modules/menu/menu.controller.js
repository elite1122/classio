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

module.exports = {
  listMenuItems,
  listCategories,
  getMenuItem
};
