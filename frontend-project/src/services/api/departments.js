import apiClient from './client.js';

export const departmentsApi = {
  getAll: () => apiClient.get('/departments'),
  create: (data) => apiClient.post('/departments', data),
};
