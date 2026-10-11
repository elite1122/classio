import api from './api';

export const accountingService = {
  recordExpense: (data) => api.post('/accounting/expenses', data),
  getExpenses: () => api.get('/accounting/expenses'),
  getShiftSummary: (date) => api.get('/accounting/closing/summary', { params: { date } }),
  finalizeDailyClosing: (data) => api.post('/accounting/closing/finalize', data),
  getDailyClosings: () => api.get('/accounting/closings'),
};
