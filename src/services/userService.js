import { apiClient } from './apiClient';

export const userService = {
  async getDirectory(params = {}) {
    const response = await apiClient.get('/users/directory', { params });
    return response.data;
  },

  async listUsers(params = {}) {
    const response = await apiClient.get('/users', { params });
    return response.data;
  },

  async getUser(id) {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  async createUser(payload) {
    const response = await apiClient.post('/users', payload);
    return response.data;
  },

  async updateUser(id, payload) {
    const response = await apiClient.patch(`/users/${id}`, payload);
    return response.data;
  },

  async updateUserStatus(id, accountStatus) {
    const response = await apiClient.patch(`/users/${id}/status`, { accountStatus });
    return response.data;
  },
};
