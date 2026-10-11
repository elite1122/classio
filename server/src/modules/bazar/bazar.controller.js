/**
 * Bazar / Purchasing Controller
 */
const bazarRepo = require('./bazar.repository');
const suppliersRepo = require('../suppliers/suppliers.repository');
const orderRepo = require('../orders/order.repository');

function generateBazarRef() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BAZAR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${num}`;
}

async function createBazarBill(req, res, next) {
  try {
    const {
      supplierId,
      purchaseDate,
      category = 'General',
      items,
      paidAmount = 0,
      paymentMethod = 'Cash',
      notes = ''
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'EMPTY_ITEMS', message: 'At least one bazar item is required.' }
      });
    }

    // 1. Calculate line amounts and total
    let totalBill = 0;
    const itemSnapshots = [];

    for (const line of items) {
      const qty = parseFloat(line.quantity) || 0;
      const rate = parseFloat(line.rate) || 0;
      const amount = Number((qty * rate).toFixed(2));
      totalBill += amount;

      itemSnapshots.push({
        name: line.name || 'Unnamed item',
        category: line.category || category,
        ingredientId: line.ingredientId || null,
        unit: line.unit || 'kg',
        quantity: qty,
        rate,
        amount
      });
    }

    totalBill = Number(totalBill.toFixed(2));
    const billRef = generateBazarRef();

    let supplierName = null;
    if (supplierId) {
      const supplier = await suppliersRepo.getSupplierById(supplierId);
      if (supplier) {
        supplierName = supplier.name;

        // Two-event principle:
        // Event 1: Record Bill (increases liability)
        await suppliersRepo.recordSupplierTransaction({
          supplierId,
          supplierName,
          billRef,
          type: 'BILL',
          amount: totalBill,
          notes: `Bazar Purchase: ${items.length} items (${category})`,
          disbursedBy: req.user.username,
          actorRole: req.user.role
        });
        await suppliersRepo.updateSupplierDue(supplierId, totalBill);

        // Event 2: If partial/full payment made
        const numPaid = parseFloat(paidAmount) || 0;
        if (numPaid > 0) {
          await suppliersRepo.recordSupplierTransaction({
            supplierId,
            supplierName,
            billRef,
            type: 'PAYMENT',
            amount: numPaid,
            paymentMethod,
            isDrawerCash: paymentMethod === 'Cash',
            notes: `Paid at purchase for ${billRef}`,
            disbursedBy: req.user.username,
            actorRole: req.user.role
          });
          await suppliersRepo.updateSupplierDue(supplierId, -numPaid);
        }
      }
    }

    // 2. Build and save Bazar bill
    const billDoc = {
      billRef,
      supplierId: supplierId || null,
      supplierName: supplierName || 'Direct Bazar / Market Vendor',
      purchaseDate: purchaseDate || new Date().toISOString(),
      category,
      items: itemSnapshots,
      totalBill,
      paidAmount: parseFloat(paidAmount) || 0,
      paymentMethod: paidAmount > 0 ? paymentMethod : null,
      recordedBy: req.user.username,
      notes,
      createdAt: new Date().toISOString()
    };

    const saved = await bazarRepo.saveBazarBill(billDoc);

    // Audit log
    await orderRepo.logAudit({
      action: 'BAZAR_BILL_CREATED',
      billRef,
      totalBill,
      supplierName: billDoc.supplierName,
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

async function listBazarBills(req, res, next) {
  try {
    const list = await bazarRepo.listBazarBills();
    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBazarBill,
  listBazarBills
};
