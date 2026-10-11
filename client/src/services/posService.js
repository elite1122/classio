import api from './api';

export async function submitPosOrder(posOrderData) {
  const response = await api.post('/pos/orders', posOrderData);
  return response;
}
