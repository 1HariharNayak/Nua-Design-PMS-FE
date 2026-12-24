import { apiClient } from './apiClient';

export const activityService = {
  async list(params = {}) {
    const response = await apiClient.get('/activity', { params });
    return response.data;
  },
};
