/**
 * Reports & Analytics Controller
 */
const reportsRepo = require('./reports.repository');

async function getSalesSummary(req, res, next) {
  try {
    const { period = 'daily', date = null } = req.query;
    const { startDate, endDate, label } = reportsRepo.getDateRange(period, date);

    const [sales, purchasing, variances] = await Promise.all([
      reportsRepo.getSalesMetrics(startDate, endDate),
      reportsRepo.getPurchasingSummary(startDate, endDate),
      reportsRepo.getClosingVariances(startDate, endDate)
    ]);

    return res.status(200).json({
      success: true,
      data: {
        period,
        label,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        sales,
        purchasing,
        variances
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getPnLSummary(req, res, next) {
  try {
    const { period = 'daily', date = null } = req.query;
    const { startDate, endDate, label } = reportsRepo.getDateRange(period, date);

    const pnl = await reportsRepo.getPnLReport(startDate, endDate);

    return res.status(200).json({
      success: true,
      data: {
        period,
        label,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        pnl
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getInventoryValuation(req, res, next) {
  try {
    const valuation = await reportsRepo.getInventoryValuation();
    return res.status(200).json({
      success: true,
      data: valuation
    });
  } catch (err) {
    next(err);
  }
}

async function exportCSV(req, res, next) {
  try {
    const { type = 'sales', period = 'daily', date = null } = req.query;
    const { startDate, endDate, label } = reportsRepo.getDateRange(period, date);

    let csvContent = '';
    const filename = `classio-${type}-report-${label.replace(/\s+/g, '-').toLowerCase()}.csv`;

    if (type === 'sales') {
      const sales = await reportsRepo.getSalesMetrics(startDate, endDate);
      csvContent = `Classio Restaurant Sales Report - ${label}\r\n`;
      csvContent += `Generated At: ${new Date().toISOString()}\r\n\r\n`;
      csvContent += `Metric,Value\r\n`;
      csvContent += `Total Orders,${sales.totalOrdersCount}\r\n`;
      csvContent += `Paid Orders,${sales.paidCount}\r\n`;
      csvContent += `Gross Sales (BDT),${sales.grossSales}\r\n`;
      csvContent += `Discounts Given (BDT),${sales.totalDiscounts}\r\n`;
      csvContent += `Delivery Fees (BDT),${sales.totalDeliveryFees}\r\n`;
      csvContent += `Net Sales Revenue (BDT),${sales.netSales}\r\n`;
      csvContent += `Average Order Value (BDT),${sales.averageOrderValue}\r\n\r\n`;

      csvContent += `Sale Channel,Orders Count,Revenue (BDT)\r\n`;
      for (const [ch, data] of Object.entries(sales.saleTypeBreakdown)) {
        csvContent += `${ch},${data.count},${data.revenue}\r\n`;
      }
      csvContent += `\r\nPayment Method,Amount (BDT)\r\n`;
      for (const [pm, amt] of Object.entries(sales.paymentMethodBreakdown)) {
        csvContent += `${pm},${amt}\r\n`;
      }
      csvContent += `\r\nTop Selling Items,Quantity Sold,Revenue (BDT)\r\n`;
      for (const item of sales.topItems) {
        csvContent += `"${item.name || item.itemId}",${item.quantity},${item.revenue}\r\n`;
      }
    } else if (type === 'expenses') {
      const expenses = await reportsRepo.getExpenseMetrics(startDate, endDate);
      csvContent = `Classio Restaurant Expense Report - ${label}\r\n`;
      csvContent += `Total Operating Expenses (BDT),${expenses.totalOperatingExpenses}\r\n\r\n`;
      csvContent += `Category,Vouchers Count,Amount (BDT)\r\n`;
      for (const c of expenses.byCategory) {
        csvContent += `"${c.category}",${c.count},${c.totalAmount}\r\n`;
      }
    } else {
      const pnl = await reportsRepo.getPnLReport(startDate, endDate);
      csvContent = `Classio Restaurant P&L Report - ${label}\r\n\r\n`;
      csvContent += `Revenue Stream,Amount (BDT)\r\n`;
      csvContent += `Gross Sales,${pnl.revenue.grossSales}\r\n`;
      csvContent += `Less: Discounts,-${pnl.revenue.discounts}\r\n`;
      csvContent += `Delivery Fees,${pnl.revenue.deliveryFees}\r\n`;
      csvContent += `Net Sales Revenue,${pnl.revenue.netSales}\r\n\r\n`;
      csvContent += `Cost of Goods Sold (FIFO Deductions),${pnl.costOfGoodsSold.totalCOGS}\r\n`;
      csvContent += `Gross Profit,${pnl.grossProfit} (${pnl.grossMarginPercent}%)\r\n\r\n`;
      csvContent += `Operating Expenses,${pnl.operatingExpenses.total}\r\n`;
      csvContent += `Estimated Operating Net Profit,${pnl.operatingNetProfit} (${pnl.netMarginPercent}%)\r\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csvContent);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSalesSummary,
  getPnLSummary,
  getInventoryValuation,
  exportCSV
};
