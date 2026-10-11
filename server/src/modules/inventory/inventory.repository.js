/**
 * Inventory, Recipe BOM & FIFO Batch Repository (Native MongoDB Driver)
 */
const { getDB, getConnectionState } = require('../../config/db');

// Verified authentic ingredients from Classio Bazar Inventory & Kitchen sheets
const DEFAULT_INGREDIENTS = [
  { id: 'ing_chicken', code: 'ING-CHIK', name: { bn: 'চিকেন (বোনলেস/মাংস)', en: 'Chicken Meat' }, unit: 'kg', minThreshold: 5.0, currentStock: 25.0 },
  { id: 'ing_bun', code: 'ING-BUN', name: { bn: 'বার্গার বান', en: 'Burger Bun' }, unit: 'pcs', minThreshold: 20, currentStock: 80 },
  { id: 'ing_cheese', code: 'ING-CHEZ', name: { bn: 'চিজ স্লাইস', en: 'Cheese Slice' }, unit: 'pcs', minThreshold: 30, currentStock: 120 },
  { id: 'ing_pasta', code: 'ING-PAST', name: { bn: 'পাস্তা', en: 'Pasta' }, unit: 'kg', minThreshold: 4.0, currentStock: 18.0 },
  { id: 'ing_chowmein', code: 'ING-CHOW', name: { bn: 'চাউমিন নুডলস', en: 'Chow Mein Noodles' }, unit: 'kg', minThreshold: 3.0, currentStock: 15.0 },
  { id: 'ing_wings', code: 'ING-WING', name: { bn: 'চিকেন উইংস', en: 'Chicken Wings' }, unit: 'pcs', minThreshold: 40, currentStock: 150 },
  { id: 'ing_prawn', code: 'ING-PRWN', name: { bn: 'প্রন (চিংড়ি)', en: 'Prawns' }, unit: 'kg', minThreshold: 2.0, currentStock: 8.0 },
  { id: 'ing_egg', code: 'ING-EGG', name: { bn: 'ডিম', en: 'Eggs' }, unit: 'pcs', minThreshold: 30, currentStock: 100 },
  { id: 'ing_oil', code: 'ING-OIL', name: { bn: 'তেল / খাঁটি সরিষার তেল', en: 'Mustard / Cooking Oil' }, unit: 'L', minThreshold: 5.0, currentStock: 20.0 },
  { id: 'ing_mayo', code: 'ING-MAYO', name: { bn: 'মেয়োনিজ ও সস', en: 'Mayonnaise & Sauce' }, unit: 'kg', minThreshold: 3.0, currentStock: 12.0 },
  { id: 'ing_box', code: 'ING-BOX', name: { bn: 'প্যাকেজিং বক্স / ফয়েল', en: 'Takeaway Box / Packaging' }, unit: 'pcs', minThreshold: 50, currentStock: 200 },
  { id: 'ing_coke', code: 'ING-COKE', name: { bn: 'কোকাকোলা (২৫০ মি.লি.)', en: 'Coca-Cola (250ml)' }, unit: 'pcs', minThreshold: 24, currentStock: 72 },
  { id: 'ing_mojo', code: 'ING-MOJO', name: { bn: 'মোজো (২৫০ মি.লি.)', en: 'Mojo (250ml)' }, unit: 'pcs', minThreshold: 24, currentStock: 60 },
  { id: 'ing_water', code: 'ING-WATR', name: { bn: 'মিনারেল ওয়াটার (৫০০ মি.লি.)', en: 'Mineral Water (500ml)' }, unit: 'pcs', minThreshold: 20, currentStock: 80 }
];

// Recipe Bills of Materials (BOM) for authentic items
const DEFAULT_RECIPES = [
  {
    itemId: 'item_1', // Thai Soup
    itemName: 'Thai Soup',
    ingredients: [
      { ingredientId: 'ing_chicken', qtyRequired: 0.08 }, // 80g chicken
      { ingredientId: 'ing_prawn', qtyRequired: 0.04 },   // 40g prawns
      { ingredientId: 'ing_egg', qtyRequired: 1 }         // 1 egg
    ]
  },
  {
    itemId: 'item_2', // Wonton
    itemName: 'Wonton',
    ingredients: [
      { ingredientId: 'ing_chicken', qtyRequired: 0.06 },
      { ingredientId: 'ing_oil', qtyRequired: 0.03 }
    ]
  },
  {
    itemId: 'item_3', // Chicken Fry
    itemName: 'Chicken Fry (2 pcs)',
    ingredients: [
      { ingredientId: 'ing_chicken', qtyRequired: 0.20 },
      { ingredientId: 'ing_oil', qtyRequired: 0.05 }
    ]
  },
  {
    itemId: 'item_4', // Classio Burger
    itemName: 'Classio Burger',
    ingredients: [
      { ingredientId: 'ing_bun', qtyRequired: 1 },
      { ingredientId: 'ing_chicken', qtyRequired: 0.12 },
      { ingredientId: 'ing_cheese', qtyRequired: 1 },
      { ingredientId: 'ing_mayo', qtyRequired: 0.02 }
    ]
  },
  {
    itemId: 'item_9', // Baked Pasta
    itemName: 'Baked Pasta',
    ingredients: [
      { ingredientId: 'ing_pasta', qtyRequired: 0.15 },
      { ingredientId: 'ing_chicken', qtyRequired: 0.08 },
      { ingredientId: 'ing_cheese', qtyRequired: 2 }
    ]
  },
  {
    itemId: 'item_10', // Chicken Chow Mein
    itemName: 'Chicken Chow Mein',
    ingredients: [
      { ingredientId: 'ing_chowmein', qtyRequired: 0.18 },
      { ingredientId: 'ing_chicken', qtyRequired: 0.08 },
      { ingredientId: 'ing_oil', qtyRequired: 0.03 }
    ]
  },
  {
    itemId: 'item_17', // Chicken Wings
    itemName: 'Chicken Wings (6 pcs)',
    ingredients: [
      { ingredientId: 'ing_wings', qtyRequired: 6 },
      { ingredientId: 'ing_oil', qtyRequired: 0.04 }
    ]
  },
  {
    itemId: 'item_18', // Coca-Cola
    itemName: 'Coca-Cola (250ml)',
    ingredients: [
      { ingredientId: 'ing_coke', qtyRequired: 1 }
    ]
  },
  {
    itemId: 'item_19', // Mojo
    itemName: 'Mojo (250ml)',
    ingredients: [
      { ingredientId: 'ing_mojo', qtyRequired: 1 }
    ]
  },
  {
    itemId: 'item_21', // Mineral Water
    itemName: 'Mineral Water (500ml)',
    ingredients: [
      { ingredientId: 'ing_water', qtyRequired: 1 }
    ]
  }
];

// Initial FIFO Purchase Batches
const DEFAULT_BATCHES = [
  { id: 'batch_01', batchNumber: 'BAT-2026-001', ingredientId: 'ing_chicken', receivedDate: '2026-10-09T06:00:00Z', unitCost: 210, originalQty: 10.0, remainingQty: 10.0, status: 'ACTIVE' },
  { id: 'batch_02', batchNumber: 'BAT-2026-002', ingredientId: 'ing_chicken', receivedDate: '2026-10-10T06:00:00Z', unitCost: 220, originalQty: 15.0, remainingQty: 15.0, status: 'ACTIVE' },
  { id: 'batch_03', batchNumber: 'BAT-2026-003', ingredientId: 'ing_bun', receivedDate: '2026-10-10T07:00:00Z', unitCost: 18, originalQty: 80, remainingQty: 80, status: 'ACTIVE' },
  { id: 'batch_04', batchNumber: 'BAT-2026-004', ingredientId: 'ing_cheese', receivedDate: '2026-10-08T07:00:00Z', unitCost: 22, originalQty: 120, remainingQty: 120, status: 'ACTIVE' },
  { id: 'batch_05', batchNumber: 'BAT-2026-005', ingredientId: 'ing_prawn', receivedDate: '2026-10-10T06:30:00Z', unitCost: 650, originalQty: 8.0, remainingQty: 8.0, status: 'ACTIVE' },
  { id: 'batch_06', batchNumber: 'BAT-2026-006', ingredientId: 'ing_coke', receivedDate: '2026-10-05T08:00:00Z', unitCost: 28, originalQty: 72, remainingQty: 72, status: 'ACTIVE' }
];

// In-memory fallbacks
let inMemoryIngredients = [...DEFAULT_INGREDIENTS];
let inMemoryRecipes = [...DEFAULT_RECIPES];
let inMemoryBatches = [...DEFAULT_BATCHES];
let inMemoryStockMovements = [];

async function getIngredients() {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const items = await db.collection('ingredients').find({}).toArray();
    if (items.length > 0) return items;
  }
  return inMemoryIngredients;
}

async function getRecipes() {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const items = await db.collection('recipes').find({}).toArray();
    if (items.length > 0) return items;
  }
  return inMemoryRecipes;
}

async function getRecipeByItemId(itemId) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('recipes').findOne({ itemId });
  }
  return inMemoryRecipes.find((r) => r.itemId === itemId) || null;
}

async function getBatchesByIngredientId(ingredientId) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db
      .collection('inventory_batches')
      .find({ ingredientId, remainingQty: { $gt: 0 } })
      .sort({ receivedDate: 1 }) // FIFO earliest first
      .toArray();
  }
  return inMemoryBatches
    .filter((b) => b.ingredientId === ingredientId && b.remainingQty > 0)
    .sort((a, b) => new Date(a.receivedDate) - new Date(b.receivedDate));
}

/**
 * Execute FIFO Stock Deduction for a confirmed order
 */
async function deductRecipeStock(order, actor = 'System') {
  if (!order || !Array.isArray(order.items)) return { success: false, cogs: 0 };

  const dbState = getConnectionState();
  const db = dbState.isConnected ? getDB() : null;

  let totalOrderCOGS = 0;
  const deductionsLog = [];

  for (const lineItem of order.items) {
    const recipe = await getRecipeByItemId(lineItem.itemId);
    if (!recipe || !Array.isArray(recipe.ingredients)) continue;

    const itemMultiplier = Number(lineItem.quantity) || 1;

    for (const reqIng of recipe.ingredients) {
      let neededQty = Number((reqIng.qtyRequired * itemMultiplier).toFixed(4));
      const activeBatches = await getBatchesByIngredientId(reqIng.ingredientId);

      let ingCOGS = 0;

      for (const batch of activeBatches) {
        if (neededQty <= 0) break;

        const deductFromBatch = Math.min(batch.remainingQty, neededQty);
        const newRemaining = Number((batch.remainingQty - deductFromBatch).toFixed(4));
        const batchSliceCost = Number((deductFromBatch * batch.unitCost).toFixed(2));

        ingCOGS += batchSliceCost;
        neededQty = Number((neededQty - deductFromBatch).toFixed(4));

        // Update batch remaining
        batch.remainingQty = newRemaining;
        if (newRemaining === 0) batch.status = 'DEPLETED';

        if (db) {
          await db.collection('inventory_batches').updateOne(
            { id: batch.id },
            { $set: { remainingQty: newRemaining, status: batch.status, updatedAt: new Date() } }
          );
        }

        // Record stock movement slice
        const movementEntry = {
          orderRef: order.orderRef,
          orderToken: order.orderToken,
          itemId: lineItem.itemId,
          ingredientId: reqIng.ingredientId,
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          depletedQty: deductFromBatch,
          unitCost: batch.unitCost,
          totalCost: batchSliceCost,
          movementType: 'RECIPE_FIFO_DEDUCTION',
          actor,
          timestamp: new Date().toISOString()
        };

        deductionsLog.push(movementEntry);
        if (db) {
          await db.collection('stock_movements').insertOne(movementEntry);
        } else {
          inMemoryStockMovements.push(movementEntry);
        }
      }

      // Decrement ingredient currentStock
      const totalDeductedForIng = reqIng.qtyRequired * itemMultiplier - Math.max(0, neededQty);
      if (db) {
        await db.collection('ingredients').updateOne(
          { id: reqIng.ingredientId },
          { $inc: { currentStock: -totalDeductedForIng }, $set: { updatedAt: new Date() } }
        );
      } else {
        const memIng = inMemoryIngredients.find((i) => i.id === reqIng.ingredientId);
        if (memIng) memIng.currentStock = Number((memIng.currentStock - totalDeductedForIng).toFixed(4));
      }

      totalOrderCOGS += ingCOGS;
    }
  }

  return {
    success: true,
    totalCOGS: Number(totalOrderCOGS.toFixed(2)),
    deductionsCount: deductionsLog.length
  };
}

async function listStockMovements(limit = 100) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    return await db.collection('stock_movements').find({}).sort({ timestamp: -1 }).limit(limit).toArray();
  }
  return [...inMemoryStockMovements].reverse().slice(0, limit);
}

module.exports = {
  getIngredients,
  getRecipes,
  getRecipeByItemId,
  getBatchesByIngredientId,
  deductRecipeStock,
  listStockMovements,
  DEFAULT_INGREDIENTS,
  DEFAULT_RECIPES,
  DEFAULT_BATCHES
};
