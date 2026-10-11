/**
 * POS (Point of Sale) Controller
 * Fast in-restaurant order taking for Dine-in, Takeaway, and Delivery.
 */
const { v4: uuidv4 } = require('crypto');
const config = require('../../config/env');
const menuRepo = require('../menu/menu.repository');
const orderRepo = require('../orders/order.repository');
const inventoryRepo = require('../inventory/inventory.repository');

function generateOrderRef() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `#CLS-POS-${num}`;
}

async function createPosOrder(req, res, next) {
  try {
    const {
      saleType, // 'Dine-in' | 'Takeaway' | 'Delivery'
      tableNumber, // required for Dine-in
      customerName,
      customerPhone,
      items,
      discountPercent = 0,
      paymentMethod = 'Cash',
      paidAmount = 0,
      notes = ''
    } = req.body;

    // 1. Validate sale type
    const validSaleTypes = ['Dine-in', 'Takeaway', 'Delivery'];
    if (!saleType || !validSaleTypes.includes(saleType)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_SALE_TYPE',
          message: `Sale type must be one of: ${validSaleTypes.join(', ')}`
        }
      });
    }

    if (saleType === 'Dine-in' && !tableNumber) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'TABLE_REQUIRED',
          message: 'Table number is required for Dine-in orders.'
        }
      });
    }

    // 2. Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMPTY_ITEMS',
          message: 'At least one menu item is required.'
        }
      });
    }

    // 3. Server-side price recalculation & line item snapshotting
    let subtotal = 0;
    const itemSnapshots = [];

    for (const line of items) {
      const menuItem = await menuRepo.getMenuItemById(line.itemId);
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'ITEM_NOT_FOUND',
            message: `Menu item '${line.itemId}' not found.`
          }
        });
      }

      const qty = parseInt(line.quantity, 10) || 1;
      const lineSubtotal = menuItem.basePrice * qty;
      subtotal += lineSubtotal;

      itemSnapshots.push({
        itemId: menuItem.id,
        itemCode: menuItem.itemCode,
        name: menuItem.name,
        unitPrice: menuItem.basePrice,
        quantity: qty,
        subtotal: lineSubtotal,
        notes: line.notes || ''
      });
    }

    // 4. Validate & compute discount
    const discountPct = Math.max(0, parseFloat(discountPercent) || 0);
    const maxCashierDiscount = config.cashierMaxDiscountPercent || 5;

    if (req.user.role === 'Cashier' && discountPct > maxCashierDiscount) {
      return res.status(422).json({
        success: false,
        error: {
          code: 'CASHIER_DISCOUNT_LIMIT_EXCEEDED',
          message: `Cashier discount cannot exceed ${maxCashierDiscount}%. Owner approval required for ${discountPct}%.`
        }
      });
    }

    const discountAmount = Math.round((subtotal * discountPct) / 100);
    const totalAmount = Math.max(0, subtotal - discountAmount);
    const numericPaid = parseFloat(paidAmount) || totalAmount;
    const changeAmount = Math.max(0, numericPaid - totalAmount);

    // 5. Build order document
    const orderDoc = {
      orderRef: generateOrderRef(),
      orderToken: `cls_pos_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      source: 'POS',
      saleType,
      fulfillmentType: saleType,
      tableNumber: saleType === 'Dine-in' ? String(tableNumber) : null,
      customer: {
        name: customerName ? String(customerName).trim() : 'Walk-in Customer',
        phone: customerPhone ? String(customerPhone).trim() : ''
      },
      items: itemSnapshots,
      subtotal,
      discountPercent: discountPct,
      discountAmount,
      totalAmount,
      paymentMethod,
      paidAmount: numericPaid,
      changeAmount,
      orderStatus: 'Confirmed', // POS orders enter confirmed right away
      paymentStatus: 'Paid',
      cashier: {
        id: req.user.id,
        username: req.user.username,
        name: req.user.fullName
      },
      notes: notes ? String(notes).trim() : '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const saved = await orderRepo.saveOrder(orderDoc);

    // 6. Automatic FIFO Recipe Stock Deduction
    await inventoryRepo.deductRecipeStock(orderDoc, req.user.username);

    // 7. Audit log if discount was given
    if (discountAmount > 0) {
      await orderRepo.logAudit({
        action: 'DISCOUNT_APPLIED',
        orderRef: orderDoc.orderRef,
        discountPercent: discountPct,
        discountAmount,
        actor: req.user.username,
        role: req.user.role
      });
    }

    return res.status(201).json({
      success: true,
      data: saved
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createPosOrder
};
