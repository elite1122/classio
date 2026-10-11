/**
 * Customer Order Controller
 * Recalculates all pricing and delivery fees on server; implements idempotency & unguessable tokens.
 */
const crypto = require('crypto');
const { validateCreateOrderRequest } = require('./order.validator');
const orderRepo = require('./order.repository');
const menuRepo = require('../menu/menu.repository');
const deliveryRepo = require('../delivery/delivery.repository');
const { ORDER_STATUS, PAYMENT_STATUS, FULFILLMENT_TYPES } = require('../../config/constants');

async function createOrder(req, res, next) {
  try {
    const idempotencyKey = req.headers['idempotency-key'] || null;

    // 1. Idempotency Check: Return existing order if key was already processed
    if (idempotencyKey) {
      const existingOrder = await orderRepo.getOrderByIdempotencyKey(idempotencyKey);
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          data: existingOrder,
          message: 'Order already processed (Idempotent response).'
        });
      }
    }

    // 2. Input Validation
    const validationErrors = validateCreateOrderRequest(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid order request payload.',
          details: validationErrors
        }
      });
    }

    const { fulfillmentType, deliveryZoneId, customer, items, paymentMethod, trxId, notes } = req.body;

    // 3. Server-side Menu Price Recalculation & Snapshotting
    let computedSubtotal = 0;
    const itemSnapshots = [];

    for (const lineItem of items) {
      const menuItem = await menuRepo.getMenuItemById(lineItem.itemId);
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'ITEM_NOT_FOUND',
            message: `Menu item '${lineItem.itemId}' does not exist.`
          }
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(409).json({
          success: false,
          error: {
            code: 'ITEM_UNAVAILABLE',
            message: `Dish '${menuItem.name.en || menuItem.name.bn}' is currently sold out.`
          }
        });
      }

      const qty = parseInt(lineItem.quantity, 10);
      const lineSubtotal = menuItem.basePrice * qty;
      computedSubtotal += lineSubtotal;

      itemSnapshots.push({
        itemId: menuItem.id,
        nameSnapshot: menuItem.name,
        unitPriceSnapshot: menuItem.basePrice,
        quantity: qty,
        subtotal: lineSubtotal,
        notes: lineItem.notes ? String(lineItem.notes).trim() : ''
      });
    }

    // 4. Server-side Delivery Fee Recalculation & Snapshotting
    let deliveryFeeSnapshot = 0;
    let deliveryZoneSnapshot = null;

    if (fulfillmentType === FULFILLMENT_TYPES.DELIVERY) {
      const zone = await deliveryRepo.getDeliveryZoneById(deliveryZoneId);
      if (!zone) {
        return res.status(422).json({
          success: false,
          error: {
            code: 'INVALID_DELIVERY_ZONE',
            message: 'Selected delivery area is not supported.'
          }
        });
      }
      deliveryFeeSnapshot = zone.fee;
      deliveryZoneSnapshot = {
        zoneId: zone.id,
        name: zone.name,
        fee: zone.fee
      };
    }

    const computedTotalAmount = computedSubtotal + deliveryFeeSnapshot;

    // 5. Unique Non-Sequential Tracking Token & Order Reference
    const orderToken = crypto.randomUUID(); // Cryptographically unguessable 128-bit token
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const orderReference = `#CLS-${randomDigits}`;

    // 6. Separate Initial State Machines
    const initialOrderStatus = ORDER_STATUS.PLACED;
    const initialPaymentStatus = paymentMethod === 'Cash'
      ? PAYMENT_STATUS.UNPAID
      : PAYMENT_STATUS.VERIFICATION_PENDING;

    // 7. Assemble Order Document
    const orderDoc = {
      orderReference,
      orderToken,
      channel: 'Online',
      fulfillmentType,
      deliveryZone: deliveryZoneSnapshot,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim().replace(/[-\s]/g, ''),
        address: customer.address ? customer.address.trim() : ''
      },
      items: itemSnapshots,
      orderNotes: notes ? String(notes).trim() : '',
      subtotal: computedSubtotal,
      deliveryFee: deliveryFeeSnapshot,
      discountAmount: 0.00,
      totalAmount: computedTotalAmount,
      orderStatus: initialOrderStatus,
      paymentStatus: initialPaymentStatus,
      paymentMethod,
      paymentDetails: {
        trxId: trxId ? String(trxId).trim() : null,
        verifiedBy: null,
        verifiedAt: null
      },
      stockDeductionStatus: 'PENDING',
      idempotencyKey,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const savedOrder = await orderRepo.saveOrder(orderDoc);

    res.status(201).json({
      success: true,
      data: {
        orderId: savedOrder._id || savedOrder.orderToken,
        orderReference: savedOrder.orderReference,
        orderToken: savedOrder.orderToken,
        subtotal: savedOrder.subtotal,
        deliveryFee: savedOrder.deliveryFee,
        totalAmount: savedOrder.totalAmount,
        orderStatus: savedOrder.orderStatus,
        paymentStatus: savedOrder.paymentStatus,
        paymentMethod: savedOrder.paymentMethod,
        items: savedOrder.items,
        customer: savedOrder.customer,
        createdAt: savedOrder.createdAt
      },
      message: 'Order placed successfully.'
    });
  } catch (err) {
    next(err);
  }
}

async function trackOrderByToken(req, res, next) {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Tracking token required.' }
      });
    }

    const order = await orderRepo.getOrderByToken(token);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { code: 'ORDER_NOT_FOUND', message: 'No order found with this tracking reference.' }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        orderReference: order.orderReference,
        orderToken: order.orderToken,
        fulfillmentType: order.fulfillmentType,
        deliveryZone: order.deliveryZone,
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        totalAmount: order.totalAmount,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        customerName: order.customer?.name,
        createdAt: order.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
}

async function listOrdersAdmin(req, res, next) {
  try {
    const orders = await orderRepo.listOrders({}, 50);
    res.status(200).json({
      success: true,
      data: orders,
      count: orders.length
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  trackOrderByToken,
  listOrdersAdmin
};
