/**
 * Accounting & Daily Closing Controller
 */
const accountingRepo = require('./accounting.repository');
const orderRepo = require('../orders/order.repository');

async function recordExpense(req, res, next) {
  try {
    const { category, amount, description = '', isCash = true } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_AMOUNT', message: 'Expense amount must be greater than zero.' }
      });
    }

    const doc = await accountingRepo.recordExpense({
      category: category || 'Operational Supplies',
      amount: numAmount,
      description: description.trim(),
      isCash: Boolean(isCash),
      recordedBy: req.user.username,
      actorRole: req.user.role
    });

    await orderRepo.logAudit({
      action: 'EXPENSE_VOUCHER_CREATED',
      voucherNo: doc.voucherNo,
      category: doc.category,
      amount: numAmount,
      actor: req.user.username,
      role: req.user.role
    });

    return res.status(201).json({
      success: true,
      data: doc
    });
  } catch (err) {
    next(err);
  }
}

async function listExpenses(req, res, next) {
  try {
    const expenses = await accountingRepo.listExpenses();
    return res.status(200).json({
      success: true,
      data: expenses
    });
  } catch (err) {
    next(err);
  }
}

async function getShiftSummary(req, res, next) {
  try {
    const summary = await accountingRepo.getDailyShiftSummary(req.query.date);
    return res.status(200).json({
      success: true,
      data: summary
    });
  } catch (err) {
    next(err);
  }
}

async function finalizeDailyClosing(req, res, next) {
  try {
    const { openingCash, countedCash, closingNotes = '', closingDate } = req.body;

    if (countedCash === undefined || countedCash === null || isNaN(parseFloat(countedCash))) {
      return res.status(400).json({
        success: false,
        error: { code: 'COUNTED_CASH_REQUIRED', message: 'Physical counted cash amount is required.' }
      });
    }

    // 1. Get official calculated numbers
    const shiftSummary = await accountingRepo.getDailyShiftSummary(closingDate);

    const actualOpening = openingCash !== undefined ? parseFloat(openingCash) : shiftSummary.openingCash;
    const expectedCash = Number(
      (actualOpening + shiftSummary.cashSales - shiftSummary.cashExpenses - shiftSummary.supplierCashPaid - shiftSummary.refundsPaid).toFixed(2)
    );

    const physicalCounted = parseFloat(countedCash);
    const variance = Number((physicalCounted - expectedCash).toFixed(2));

    let varianceStatus = 'BALANCED';
    if (variance < 0) varianceStatus = 'SHORTAGE';
    if (variance > 0) varianceStatus = 'SURPLUS';

    const closingDoc = {
      closingRef: `CLS-CLOSE-${(closingDate || shiftSummary.shiftDate).replace(/-/g, '')}`,
      closingDate: closingDate || shiftSummary.shiftDate,
      openingCash: actualOpening,
      cashSales: shiftSummary.cashSales,
      digitalSales: shiftSummary.digitalSales,
      cashExpenses: shiftSummary.cashExpenses,
      supplierCashPaid: shiftSummary.supplierCashPaid,
      refundsPaid: shiftSummary.refundsPaid,
      expectedClosingCash: expectedCash,
      countedCash: physicalCounted,
      variance,
      varianceStatus,
      closingNotes: closingNotes.trim(),
      cashier: {
        id: req.user.id,
        username: req.user.username,
        name: req.user.fullName
      },
      isImmutable: true,
      closedAt: new Date().toISOString()
    };

    const saved = await accountingRepo.saveDailyClosing(closingDoc);

    // Tamper-evident audit log
    await orderRepo.logAudit({
      action: 'DAILY_CLOSING_FINALIZED',
      closingRef: closingDoc.closingRef,
      closingDate: closingDoc.closingDate,
      expectedCash,
      countedCash: physicalCounted,
      variance,
      varianceStatus,
      actor: req.user.username,
      role: req.user.role
    });

    return res.status(201).json({
      success: true,
      data: saved
    });
  } catch (err) {
    next(err);
  }
}

async function listDailyClosings(req, res, next) {
  try {
    const list = await accountingRepo.listDailyClosings();
    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  recordExpense,
  listExpenses,
  getShiftSummary,
  finalizeDailyClosing,
  listDailyClosings
};
