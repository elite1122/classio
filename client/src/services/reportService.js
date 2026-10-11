import api from './api';

export const reportService = {
  getSalesSummary: (params = {}) => api.get('/reports/sales', { params }),
  getPnLSummary: (params = {}) => api.get('/reports/pnl', { params }),
  getInventoryValuation: () => api.get('/reports/inventory-valuation'),
  exportCSVUrl: (type = 'sales', period = 'daily', date = '') => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${baseUrl}/reports/export-csv?type=${type}&period=${period}&date=${date || ''}`;
  },
};
