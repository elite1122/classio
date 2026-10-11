/**
 * Delivery Areas Data Access Repository
 */
const { getConnectionState, getDB } = require('../../config/db');

const DEFAULT_DELIVERY_ZONES = [
  { id: 'zone_1', zoneCode: 'MIRPUR-10', name: { bn: 'মিরপুর-১০ / বেনারসি পল্লী', en: 'Mirpur-10 / Benarosi Palli' }, fee: 50, estimatedTimeMin: 30, isActive: true },
  { id: 'zone_2', zoneCode: 'PALLABI', name: { bn: 'পল্লবী / মিরপুর-১২', en: 'Pallabi / Mirpur-12' }, fee: 60, estimatedTimeMin: 40, isActive: true },
  { id: 'zone_3', zoneCode: 'MIRPUR-1', name: { bn: 'মিরপুর-১ / সনি সিনেমা হল', en: 'Mirpur-1 / Sony Cinema Hall' }, fee: 70, estimatedTimeMin: 45, isActive: true },
  { id: 'zone_4', zoneCode: 'MIRPUR-2', name: { bn: 'মিরপুর-২ / জাতীয় স্টেডিয়াম', en: 'Mirpur-2 / National Stadium' }, fee: 60, estimatedTimeMin: 35, isActive: true },
  { id: 'zone_5', zoneCode: 'MIRPUR-11', name: { bn: 'মিরপুর-১১ / পুরবী সিনেমা হল', en: 'Mirpur-11 / Purobi' }, fee: 50, estimatedTimeMin: 30, isActive: true },
];

async function getDeliveryZones() {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const zones = await db.collection('delivery_zones').find({ isActive: true }).toArray();
    if (zones.length > 0) return zones;
  }
  return DEFAULT_DELIVERY_ZONES;
}

async function getDeliveryZoneById(id) {
  const zones = await getDeliveryZones();
  return zones.find((z) => z.id === id || z.zoneCode === id) || null;
}

module.exports = {
  getDeliveryZones,
  getDeliveryZoneById,
  DEFAULT_DELIVERY_ZONES
};
