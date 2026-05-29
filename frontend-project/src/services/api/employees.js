import apiClient from './client.js';

export const employeesApi = {
  getAll: () => apiClient.get('/employees'),
  getNextNumber: () => apiClient.get('/employees/next-number'),
  create: (data) => apiClient.post('/employees', data),
  update: (id, data) => apiClient.put(`/employees/${id}`, data),
  delete: (id) => apiClient.delete(`/employees/${id}`),
};
