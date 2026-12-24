import { apiClient } from './apiClient';

export const notificationService = {
  async list() {
    const response = await apiClient.get('/notifications');
    return response.data;
  },
  async markRead(id) {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },
  async markAllRead() {
    const response = await apiClient.patch('/notifications/read-all');
    return response.data;
  },
};
