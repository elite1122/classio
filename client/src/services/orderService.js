import api from './api';

export async function createOrder(orderData, customIdempotencyKey = null) {
  const idempotencyKey = customIdempotencyKey || `order_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const response = await api.post('/orders', orderData, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  return response;
}

export async function trackOrder(token) {
  const response = await api.get(`/orders/track/${encodeURIComponent(token)}`);
  return response;
}
