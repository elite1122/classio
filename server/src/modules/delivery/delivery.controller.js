/**
 * Delivery Areas Controller
 */
const deliveryRepo = require('./delivery.repository');

async function listDeliveryZones(req, res, next) {
  try {
    const zones = await deliveryRepo.getDeliveryZones();
    res.status(200).json({
      success: true,
      data: zones
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listDeliveryZones };
