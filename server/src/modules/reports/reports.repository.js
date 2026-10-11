/**
 * Reports & Business Analytics Repository (Native MongoDB Driver)
 */
const { getDB, getConnectionState } = require('../../config/db');
const orderRepo = require('../orders/order.repository');
const inventoryRepo = require('../inventory/inventory.repository');
const suppliersRepo = require('../suppliers/suppliers.repository');
const accountingRepo = require('../accounting/accounting.repository');
const bazarRepo = require('../bazar/bazar.repository');

/**
 * Compute ISO date range boundaries based on period and reference date
 */
function getDateRange(period = 'daily', dateStr = null) {
  const ref = dateStr ? new Date(dateStr) : new Date();
  let startDate;
  let endDate;
  let label;

  if (period === 'monthly') {
    startDate = new Date(ref.getFullYear(), ref.getMonth(), 1, 0, 0, 0, 0);
    endDate = new Date(ref.getFullYear(), ref.getMonth() + 1, 0, 23, 59, 59, 999);
    label = `${ref.toLocaleString('en-US', { month: 'long' })} ${ref.getFullYear()}`;
  } else if (period === 'yearly') {
    startDate = new Date(ref.getFullYear(), 0, 1, 0, 0, 0, 0);
    endDate = new Date(ref.getFullYear(), 11, 31, 23, 59, 59, 999);
    label = `Year ${ref.getFullYear()}`;
  } else {
    // Default: daily
    startDate = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), 0, 0, 0, 0);
    endDate = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), 23, 59, 59, 999);
    label = startDate.toISOString().slice(0, 10);
  }

  return {
    startDate,
    endDate,
    period,
    label
  };
}

/**
 * Fetch and aggregate sales performance
 */
async function getSalesMetrics(startDate, endDate) {
  const allOrders = await orderRepo.listOrders({}, 1000);
  const periodOrders = allOrders.filter((o) => {
    const d = new Date(o.createdAt);
    return d >= startDate && d <= endDate;
  });

  let totalOrdersCount = 0;
  let cancelledCount = 0;
  let paidCount = 0;
  let grossSales = 0;
  let totalDiscounts = 0;
  let totalDeliveryFees = 0;
  let netSales = 0;

  const saleTypeBreakdown = {
    'Dine-in': { count: 0, revenue: 0 },
    'Takeaway': { count: 0, revenue: 0 },
    'Delivery': { count: 0, revenue: 0 }
  };

  const paymentMethodBreakdown = {
    Cash: 0,
    bKash: 0,
    Nagad: 0,
    Card: 0,
    Bank: 0
  };

  const paymentStatusBreakdown = {
    Paid: 0,
    'Verification Pending': 0,
    Pending: 0,
    Failed: 0,
    Refunded: 0
  };

  const itemPopularityMap = {};

  for (const o of periodOrders) {
    if (o.orderStatus === 'Cancelled') {
      cancelledCount++;
      continue;
    }

    totalOrdersCount++;

    // Items value
    let orderGross = 0;
    if (Array.isArray(o.items)) {
      for (const line of o.items) {
        const lineTotal = Number(line.price || 0) * Number(line.quantity || 1);
        orderGross += lineTotal;

        // Top items ranking
        const key = line.itemId || line.name;
        if (!itemPopularityMap[key]) {
          itemPopularityMap[key] = {
            itemId: line.itemId,
            name: line.name,
            quantity: 0,
            revenue: 0
          };
        }
        itemPopularityMap[key].quantity += Number(line.quantity || 1);
        itemPopularityMap[key].revenue += lineTotal;
      }
    }

    grossSales += orderGross;
    const discount = Number(o.discountAmount || 0);
    totalDiscounts += discount;

    const deliveryFee = Number(o.deliveryFee || 0);
    totalDeliveryFees += deliveryFee;

    const finalAmount = Number(o.totalAmount || 0);
    if (o.paymentStatus === 'Paid') {
      paidCount++;
      netSales += finalAmount;

      if (paymentMethodBreakdown[o.paymentMethod] !== undefined) {
        paymentMethodBreakdown[o.paymentMethod] += finalAmount;
      }
    }

    // Sale type channel breakdown
    const stKey = o.saleType || 'Dine-in';
    if (saleTypeBreakdown[stKey]) {
      saleTypeBreakdown[stKey].count++;
      saleTypeBreakdown[stKey].revenue += finalAmount;
    }

    // Payment status counts
    const psKey = o.paymentStatus || 'Pending';
    paymentStatusBreakdown[psKey] = (paymentStatusBreakdown[psKey] || 0) + 1;
  }

  // Format top items array
  const topItems = Object.values(itemPopularityMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  const averageOrderValue = paidCount > 0 ? Number((netSales / paidCount).toFixed(2)) : 0;
  const cancellationRate = (totalOrdersCount + cancelledCount) > 0
    ? Number(((cancelledCount / (totalOrdersCount + cancelledCount)) * 100).toFixed(1))
    : 0;

  return {
    totalOrdersCount,
    paidCount,
    cancelledCount,
    cancellationRate,
    grossSales: Number(grossSales.toFixed(2)),
    totalDiscounts: Number(totalDiscounts.toFixed(2)),
    totalDeliveryFees: Number(totalDeliveryFees.toFixed(2)),
    netSales: Number(netSales.toFixed(2)),
    averageOrderValue,
    saleTypeBreakdown,
    paymentMethodBreakdown,
    paymentStatusBreakdown,
    topItems
  };
}

/**
 * Aggregate Cost of Goods Sold (COGS) from FIFO recipe deductions
 */
async function getCOGSMetrics(startDate, endDate) {
  const movements = await inventoryRepo.listStockMovements(1000);
  const periodMovements = movements.filter((m) => {
    const d = new Date(m.timestamp);
    return d >= startDate && d <= endDate && m.movementType === 'RECIPE_FIFO_DEDUCTION';
  });

  let totalCOGS = 0;
  const ingredientCostMap = {};

  for (const m of periodMovements) {
    const cost = Number(m.totalCost || 0);
    totalCOGS += cost;

    const ingId = m.ingredientId || 'unknown';
    if (!ingredientCostMap[ingId]) {
      ingredientCostMap[ingId] = {
        ingredientId: ingId,
        depletedQty: 0,
        totalCost: 0
      };
    }
    ingredientCostMap[ingId].depletedQty += Number(m.depletedQty || 0);
    ingredientCostMap[ingId].totalCost += cost;
  }

  return {
    totalCOGS: Number(totalCOGS.toFixed(2)),
    deductionsCount: periodMovements.length,
    byIngredient: Object.values(ingredientCostMap)
  };
}

/**
 * Aggregate petty cash operating expenses
 */
async function getExpenseMetrics(startDate, endDate) {
  const allExpenses = await accountingRepo.listExpenses();
  const periodExpenses = allExpenses.filter((e) => {
    const d = new Date(e.createdAt);
    return d >= startDate && d <= endDate;
  });

  let totalOperatingExpenses = 0;
  const categoryMap = {};

  for (const exp of periodExpenses) {
    const amt = Number(exp.amount || 0);
    totalOperatingExpenses += amt;

    const cat = exp.category || 'General';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { category: cat, totalAmount: 0, count: 0 };
    }
    categoryMap[cat].totalAmount += amt;
    categoryMap[cat].count++;
  }

  return {
    totalOperatingExpenses: Number(totalOperatingExpenses.toFixed(2)),
    voucherCount: periodExpenses.length,
    byCategory: Object.values(categoryMap).sort((a, b) => b.totalAmount - a.totalAmount)
  };
}

/**
 * Comprehensive P&L calculation reconciling Gross Profit & Operating Net
 */
async function getPnLReport(startDate, endDate) {
  const [sales, cogs, expenses] = await Promise.all([
    getSalesMetrics(startDate, endDate),
    getCOGSMetrics(startDate, endDate),
    getExpenseMetrics(startDate, endDate)
  ]);

  const netSales = sales.netSales;
  const costOfGoodsSold = cogs.totalCOGS;
  const grossProfit = Number((netSales - costOfGoodsSold).toFixed(2));
  const grossMarginPercent = netSales > 0 ? Number(((grossProfit / netSales) * 100).toFixed(1)) : 0;

  const operatingExpenses = expenses.totalOperatingExpenses;
  const operatingNetProfit = Number((grossProfit - operatingExpenses).toFixed(2));
  const netMarginPercent = netSales > 0 ? Number(((operatingNetProfit / netSales) * 100).toFixed(1)) : 0;

  return {
    revenue: {
      grossSales: sales.grossSales,
      discounts: sales.totalDiscounts,
      deliveryFees: sales.totalDeliveryFees,
      netSales: sales.netSales
    },
    costOfGoodsSold: {
      totalCOGS: costOfGoodsSold,
      depletionEvents: cogs.deductionsCount
    },
    grossProfit,
    grossMarginPercent,
    operatingExpenses: {
      total: operatingExpenses,
      categories: expenses.byCategory
    },
    operatingNetProfit,
    netMarginPercent,
    disclosures: [
      'Excludes income tax/VAT (out of current release scope).',
      'Excludes non-cash depreciation and long-term capital leases.',
      'Cost of Goods Sold is calculated from verified FIFO batch ingredient deductions at order fulfillment.'
    ]
  };
}

/**
 * Inventory Valuation Snapshot
 */
async function getInventoryValuation() {
  const dbState = getConnectionState();
  let batches = [];
  let ingredients = [];

  if (dbState.isConnected) {
    const db = getDB();
    batches = await db.collection('inventory_batches').find({ status: 'ACTIVE', remainingQty: { $gt: 0 } }).toArray();
    ingredients = await db.collection('ingredients').find({}).toArray();
  } else {
    ingredients = await inventoryRepo.getIngredients();
    batches = inventoryRepo.DEFAULT_BATCHES.filter((b) => b.remainingQty > 0);
  }

  let totalValuation = 0;
  const valuationByIngredient = {};

  for (const b of batches) {
    const value = Number(b.remainingQty || 0) * Number(b.unitCost || 0);
    totalValuation += value;

    if (!valuationByIngredient[b.ingredientId]) {
      valuationByIngredient[b.ingredientId] = {
        ingredientId: b.ingredientId,
        batchesCount: 0,
        totalQty: 0,
        totalValue: 0
      };
    }
    valuationByIngredient[b.ingredientId].batchesCount++;
    valuationByIngredient[b.ingredientId].totalQty += Number(b.remainingQty || 0);
    valuationByIngredient[b.ingredientId].totalValue += value;
  }

  return {
    totalValuation: Number(totalValuation.toFixed(2)),
    activeBatchesCount: batches.length,
    ingredientsCount: ingredients.length,
    byIngredient: Object.values(valuationByIngredient)
  };
}

/**
 * Supplier Payables & Purchasing summary
 */
async function getPurchasingSummary(startDate, endDate) {
  const allBills = await bazarRepo.listBazarBills(500);
  const periodBills = allBills.filter((b) => {
    const d = new Date(b.purchaseDate || b.createdAt);
    return d >= startDate && d <= endDate;
  });

  let totalBazarSpend = 0;
  let totalBazarPaidAtPurchase = 0;

  for (const b of periodBills) {
    totalBazarSpend += Number(b.totalBill || 0);
    totalBazarPaidAtPurchase += Number(b.paidAmount || 0);
  }

  const suppliers = await suppliersRepo.getSuppliers();
  let totalOutstandingDue = 0;
  for (const s of suppliers) {
    totalOutstandingDue += Number(s.currentDue || 0);
  }

  return {
    bazarBillsCount: periodBills.length,
    totalBazarSpend: Number(totalBazarSpend.toFixed(2)),
    totalBazarPaidAtPurchase: Number(totalBazarPaidAtPurchase.toFixed(2)),
    creditPurchased: Number(Math.max(0, totalBazarSpend - totalBazarPaidAtPurchase).toFixed(2)),
    totalOutstandingSupplierDue: Number(totalOutstandingDue.toFixed(2))
  };
}

/**
 * Cash Drawer Closings & Variance analysis
 */
async function getClosingVariances(startDate, endDate) {
  const allClosings = await accountingRepo.listDailyClosings(200);
  const periodClosings = allClosings.filter((c) => {
    const d = new Date(c.closingDate || c.closedAt);
    return d >= startDate && d <= endDate;
  });

  let totalVariance = 0;
  let shortageCount = 0;
  let surplusCount = 0;
  let balancedCount = 0;

  for (const c of periodClosings) {
    const v = Number(c.variance || 0);
    totalVariance += v;
    if (v < 0) shortageCount++;
    else if (v > 0) surplusCount++;
    else balancedCount++;
  }

  return {
    closingsCount: periodClosings.length,
    netVariance: Number(totalVariance.toFixed(2)),
    shortageCount,
    surplusCount,
    balancedCount,
    closings: periodClosings
  };
}

module.exports = {
  getDateRange,
  getSalesMetrics,
  getCOGSMetrics,
  getExpenseMetrics,
  getPnLReport,
  getInventoryValuation,
  getPurchasingSummary,
  getClosingVariances
};
