import api from './api';

export async function fetchKitchenQueue() {
  const response = await api.get('/kitchen/queue');
  return response;
}

export async function updateKitchenOrderStatus(orderId, status) {
  const response = await api.patch(`/kitchen/orders/${orderId}/status`, { status });
  return response;
}
