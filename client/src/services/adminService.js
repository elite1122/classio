import api from './api';

export async function fetchAdminOrders(params = {}) {
  const response = await api.get('/admin/orders', { params });
  return response;
}

export async function verifyOrderPayment(orderId, notes = '') {
  const response = await api.patch(`/admin/orders/${orderId}/verify-payment`, { notes });
  return response;
}

export async function rejectOrderPayment(orderId, reason = '') {
  const response = await api.patch(`/admin/orders/${orderId}/reject-payment`, { reason });
  return response;
}

export async function updateOrderStatus(orderId, orderStatus) {
  const response = await api.patch(`/admin/orders/${orderId}/status`, { orderStatus });
  return response;
}
