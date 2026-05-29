import apiClient from './client.js';

export const sparePartsApi = {
  getAll: () => apiClient.get('/spare-parts'),
  create: (data) => apiClient.post('/spare-parts', data),
  update: (id, data) => apiClient.put(`/spare-parts/${id}`, data),
  delete: (id) => apiClient.delete(`/spare-parts/${id}`),
};
