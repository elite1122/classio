import api from './api';

export const supplierService = {
  getSuppliers: () => api.get('/suppliers'),
  createSupplier: (data) => api.post('/suppliers', data),
  getSupplierLedger: (id) => api.get(`/suppliers/${id}/ledger`),
  disbursePayment: (id, data) => api.post(`/suppliers/${id}/payments`, data),
};
