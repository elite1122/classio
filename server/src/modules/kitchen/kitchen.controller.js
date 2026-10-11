/**
 * Kitchen Display System (KDS) Controller
 */
const orderRepo = require('../orders/order.repository');

async function getKitchenQueue(req, res, next) {
  try {
    const allActive = await orderRepo.listOrders(
      { orderStatus: { $in: ['Confirmed', 'Preparing', 'Ready'] } },
      100
    );

    // Filter in case in-memory fallback list returned all orders
    const activeKitchenOrders = allActive
      .filter((o) => ['Confirmed', 'Preparing', 'Ready'].includes(o.orderStatus))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)) // Oldest first
      .map((o) => {
        const elapsedMins = Math.max(
          0,
          Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 60000)
        );
        return {
          ...o,
          elapsedMinutes: elapsedMins,
          urgency: elapsedMins > 20 ? 'CRITICAL' : elapsedMins > 10 ? 'WARNING' : 'NORMAL'
        };
      });

    return res.status(200).json({
      success: true,
      data: activeKitchenOrders
    });
  } catch (err) {
    next(err);
  }
}

async function updateKitchenStatus(req, res, next) {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const allowed = ['Preparing', 'Ready', 'Completed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATUS', message: `Kitchen status must be one of: ${allowed.join(', ')}` }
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
      orderStatus: status,
      kitchenUpdatedBy: {
        id: req.user.id,
        username: req.user.username,
        updatedAt: new Date().toISOString()
      }
    });

    await orderRepo.logAudit({
      action: 'KITCHEN_STATUS_UPDATE',
      orderRef: order.orderRef,
      oldStatus: order.orderStatus,
      newStatus: status,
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
  getKitchenQueue,
  updateKitchenStatus
};
