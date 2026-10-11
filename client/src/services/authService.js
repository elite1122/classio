import api from './api';

export async function loginUser(identifier, password) {
  const response = await api.post('/auth/login', { identifier, password });
  return response;
}

export async function loginStaff(username, password) {
  const response = await api.post('/auth/login', { username, password });
  return response;
}

export async function registerCustomer(customerData) {
  const response = await api.post('/auth/register', customerData);
  return response;
}

export async function getSessionUser() {
  const response = await api.get('/auth/me');
  return response;
}
