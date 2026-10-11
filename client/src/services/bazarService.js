import api from './api';

export const bazarService = {
  createBazarBill: (data) => api.post('/bazar/bills', data),
  getBazarBills: () => api.get('/bazar/bills'),
};
