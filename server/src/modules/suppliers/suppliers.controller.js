/**
 * Supplier Management & Ledger Controller
 */
const suppliersRepo = require('./suppliers.repository');

async function listSuppliers(req, res, next) {
  try {
    const list = await suppliersRepo.getSuppliers();
    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (err) {
    next(err);
  }
}

async function createSupplier(req, res, next) {
  try {
    const { name, phone, category, openingBalance = 0 } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'NAME_REQUIRED', message: 'Supplier name is required.' }
      });
    }

    const supplierId = `sup_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const created = await suppliersRepo.createSupplier({
      id: supplierId,
      name: name.trim(),
      phone: phone ? phone.trim() : '',
      category: category || 'General',
      openingBalance: parseFloat(openingBalance) || 0
    });

    return res.status(201).json({
      success: true,
      data: created
    });
  } catch (err) {
    next(err);
  }
}

async function getSupplierLedger(req, res, next) {
  try {
    const { id } = req.params;
    const supplier = await suppliersRepo.getSupplierById(id);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        error: { code: 'SUPPLIER_NOT_FOUND', message: 'Supplier not found.' }
      });
    }

    const ledger = await suppliersRepo.getSupplierLedger(id);
    return res.status(200).json({
      success: true,
      data: {
        supplier,
        ledger
      }
    });
  } catch (err) {
    next(err);
  }
}

async function disbursePayment(req, res, next) {
  try {
    const { id } = req.params;
    const { amount, paymentMethod = 'Cash', referenceNo = '', notes = '' } = req.body;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_AMOUNT', message: 'Payment amount must be greater than zero.' }
      });
    }

    const supplier = await suppliersRepo.getSupplierById(id);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        error: { code: 'SUPPLIER_NOT_FOUND', message: 'Supplier not found.' }
      });
    }

    // Record disbursement transaction
    const tx = await suppliersRepo.recordSupplierTransaction({
      supplierId: id,
      supplierName: supplier.name,
      type: 'PAYMENT', // 'BILL' or 'PAYMENT'
      amount: numAmount,
      paymentMethod,
      referenceNo,
      notes,
      isDrawerCash: paymentMethod === 'Cash',
      disbursedBy: req.user.username,
      actorRole: req.user.role
    });

    // Reduce supplier outstanding balance
    await suppliersRepo.updateSupplierDue(id, -numAmount);

    return res.status(200).json({
      success: true,
      data: tx
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listSuppliers,
  createSupplier,
  getSupplierLedger,
  disbursePayment
};
