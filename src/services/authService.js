import { apiClient } from './apiClient';

let inFlightRefresh = null;

export const authService = {
  async login({ email, password }) {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  async refresh() {
    if (!inFlightRefresh) {
      inFlightRefresh = apiClient
        .post('/auth/refresh')
        .then((response) => response.data)
        .finally(() => {
          inFlightRefresh = null;
        });
    }
    return inFlightRefresh;
  },

  async forgotPassword({ email }) {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword({ token, password }) {
    const response = await apiClient.post('/auth/reset-password', { token, password });
    return response.data;
  },

  async changePassword({ currentPassword, newPassword }) {
    const response = await apiClient.patch('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  async logout() {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};
