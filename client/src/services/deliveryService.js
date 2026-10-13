import api from './api';

export const FALLBACK_DELIVERY_ZONES = [
  { id: 'zone_1', name: 'Daffodil Smart City (Campus & Halls)', fee: 50 },
  { id: 'zone_2', name: 'Ashulia Model Town / Dattapara', fee: 60 },
  { id: 'zone_3', name: 'Khagan / Choto Bashaboo', fee: 60 },
  { id: 'zone_4', name: 'Birulia Road / Akran', fee: 70 },
  { id: 'zone_5', name: 'Savar Cantonment Gate / Baipail', fee: 80 },
];

export async function fetchDeliveryZones() {
  try {
    const res = await api.get('/delivery-zones');
    if (res?.success && Array.isArray(res.data)) {
      return res.data;
    }
    return FALLBACK_DELIVERY_ZONES;
  } catch (err) {
    console.warn('[DeliveryService] Failed to load remote zones, using fallbacks:', err?.message || err);
    return FALLBACK_DELIVERY_ZONES;
  }
}
