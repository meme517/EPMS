import apiClient from './client.js';

export const salariesApi = {
  getAll: () => apiClient.get('/salaries'),
  create: (data) => apiClient.post('/salaries', data),
  update: (id, data) => apiClient.put(`/salaries/${id}`, data),
  delete: (id) => apiClient.delete(`/salaries/${id}`),
  getReport: (month, year) => 
    apiClient.get('/reports/monthly', { params: { month, year } }),
};
