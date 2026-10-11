/**
 * Admin & Cashier Order Management Controller
 */
const orderRepo = require('../orders/order.repository');
const inventoryRepo = require('../inventory/inventory.repository');

async function getOrders(req, res, next) {
  try {
    const { search, orderStatus, paymentStatus, saleType, limit = 100 } = req.query;

    const query = {};
    if (orderStatus && orderStatus !== 'all') {
      query.orderStatus = orderStatus;
    }
    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }
    if (saleType && saleType !== 'all') {
      query.saleType = saleType;
    }

    const result = await orderRepo.getOrdersWithKPIs(query);

    let filteredOrders = result.orders;
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filteredOrders = filteredOrders.filter(
        (o) =>
          (o.orderRef && o.orderRef.toLowerCase().includes(q)) ||
          (o.customer?.name && o.customer.name.toLowerCase().includes(q)) ||
          (o.customer?.phone && o.customer.phone.includes(q)) ||
          (o.trxId && o.trxId.toLowerCase().includes(q))
      );
    }

    return res.status(200).json({
      success: true,
      data: {
        orders: filteredOrders.slice(0, parseInt(limit, 10) || 100),
        kpis: result.kpis
      }
    });
  } catch (err) {
    next(err);
  }
}

async function verifyPayment(req, res, next) {
  try {
    const { orderId } = req.params;
    const { notes } = req.body;

    const order = await orderRepo.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { code: 'ORDER_NOT_FOUND', message: 'Order not found.' }
      });
    }

    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_PAID', message: 'Order payment is already marked as Paid.' }
      });
    }

    const updated = await orderRepo.updateOrder(orderId, {
      paymentStatus: 'Paid',
      orderStatus: order.orderStatus === 'Placed' ? 'Confirmed' : order.orderStatus,
      paymentVerifiedBy: {
        id: req.user.id,
        username: req.user.username,
        role: req.user.role,
        verifiedAt: new Date().toISOString()
      },
      paymentNotes: notes || ''
    });

    // Deduct recipe stock via FIFO
    await inventoryRepo.deductRecipeStock(order, req.user.username);

    await orderRepo.logAudit({
      action: 'PAYMENT_VERIFIED',
      orderRef: order.orderRef,
      orderToken: order.orderToken,
      amount: order.totalAmount,
      method: order.paymentMethod,
      trxId: order.trxId || null,
      actor: req.user.username,
      role: req.user.role
    });

    return res.status(200).json({
      success: true,
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

async function rejectPayment(req, res, next) {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'REASON_REQUIRED', message: 'Rejection reason is required.' }
      });
    }

    const order = await orderRepo.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { code: 'ORDER_NOT_FOUND', message: 'Order not found.' }
      });
    }

    const updated = await orderRepo.updateOrder(orderId, {
      paymentStatus: 'Rejected',
      orderStatus: 'Cancelled',
      rejectionReason: reason.trim(),
      rejectedBy: {
        id: req.user.id,
        username: req.user.username,
        role: req.user.role,
        rejectedAt: new Date().toISOString()
      }
    });

    await orderRepo.logAudit({
      action: 'PAYMENT_REJECTED',
      orderRef: order.orderRef,
      orderToken: order.orderToken,
      reason: reason.trim(),
      actor: req.user.username,
      role: req.user.role
    });

    return res.status(200).json({
      success: true,
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    const allowed = ['Placed', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATUS', message: `Status must be one of: ${allowed.join(', ')}` }
      });
    }

    const order = await orderRepo.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { code: 'ORDER_NOT_FOUND', message: 'Order not found.' }
      });
    }

    const updated = await orderRepo.updateOrder(orderId, {
      orderStatus
    });

    await orderRepo.logAudit({
      action: 'STATUS_UPDATED',
      orderRef: order.orderRef,
      oldStatus: order.orderStatus,
      newStatus: orderStatus,
      actor: req.user.username,
      role: req.user.role
    });

    return res.status(200).json({
      success: true,
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getOrders,
  verifyPayment,
  rejectPayment,
  updateStatus
};
