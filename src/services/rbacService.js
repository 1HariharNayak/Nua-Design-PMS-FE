import { apiClient } from './apiClient';

export const rbacService = {
  async getMyPermissions() {
    const response = await apiClient.get('/rbac/me');
    return response.data;
  },

  async getPermissionMatrix() {
    const response = await apiClient.get('/rbac/matrix');
    return response.data;
  },
};
