import apiClient from './client.js';

export const usersApi = {
  login: (credentials) => apiClient.post('/login', credentials),
  logout: () => apiClient.post('/logout', {}),
  recover: (username) => apiClient.post('/recover', { username }),
  verifyRecoveryWord: (data) => apiClient.post('/verify-recovery-word', data),
  resetPassword: (data) => apiClient.post('/reset-password', data),
  getMe: () => apiClient.get('/me'),
};
