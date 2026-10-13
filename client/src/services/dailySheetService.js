import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getAuthHeaders() {
  const token = localStorage.getItem('classio_token');
  return {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  };
}

export const dailySheetService = {
  async listSheets(params = {}) {
    const res = await axios.get(`${API_BASE_URL}/daily-sheets`, {
      ...getAuthHeaders(),
      params
    });
    return res.data;
  },

  async getSheetById(id) {
    const res = await axios.get(`${API_BASE_URL}/daily-sheets/${id}`, getAuthHeaders());
    return res.data;
  },

  async saveSheet(sheetData) {
    const res = await axios.post(`${API_BASE_URL}/daily-sheets`, sheetData, getAuthHeaders());
    return res.data;
  },

  async deleteSheet(id) {
    const res = await axios.delete(`${API_BASE_URL}/daily-sheets/${id}`, getAuthHeaders());
    return res.data;
  }
};
