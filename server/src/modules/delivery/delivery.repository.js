/**
 * Delivery Areas Data Access Repository
 */
const { getConnectionState, getDB } = require('../../config/db');

const DEFAULT_DELIVERY_ZONES = [
  { id: 'zone_1', zoneCode: 'DSC-CAMPUS', name: { bn: 'ড্যাফোডিল স্মার্ট সিটি (ক্যাম্পাস ও হলসমূহ)', en: 'Daffodil Smart City (Campus & Halls)' }, fee: 50, estimatedTimeMin: 25, isActive: true },
  { id: 'zone_2', zoneCode: 'ASHULIA-MODEL', name: { bn: 'আশুলিয়া মডেল টাউন / দত্তপাড়া', en: 'Ashulia Model Town / Dattapara' }, fee: 60, estimatedTimeMin: 35, isActive: true },
  { id: 'zone_3', zoneCode: 'KHAGAN', name: { bn: 'খাগান / ছোট বাশাবো', en: 'Khagan / Choto Bashaboo' }, fee: 60, estimatedTimeMin: 35, isActive: true },
  { id: 'zone_4', zoneCode: 'BIRULIA', name: { bn: 'বিরুলিয়া রোড / আকরান', en: 'Birulia Road / Akran' }, fee: 70, estimatedTimeMin: 40, isActive: true },
  { id: 'zone_5', zoneCode: 'SAVAR-GATE', name: { bn: 'সাভার সেনানিবাস গেট / বাইপাইল', en: 'Savar Cantonment Gate / Baipail' }, fee: 80, estimatedTimeMin: 45, isActive: true },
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
