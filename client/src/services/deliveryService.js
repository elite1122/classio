import api from './api';

export const FALLBACK_DELIVERY_ZONES = [
  { id: 'zone_1', name: 'Mirpur-10 / Benarosi Palli', fee: 50 },
  { id: 'zone_2', name: 'Pallabi / Mirpur-12', fee: 60 },
  { id: 'zone_3', name: 'Mirpur-1 / Sony Cinema Hall', fee: 70 },
  { id: 'zone_4', name: 'Mirpur-2 / National Stadium', fee: 60 },
  { id: 'zone_5', name: 'Mirpur-11 / Purobi', fee: 50 },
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
