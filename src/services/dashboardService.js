import { apiClient } from './apiClient';

export const dashboardService = {
  async get(period = 'quarter') {
    const response = await apiClient.get('/dashboard', { params: { period } });
    return response.data;
  },
};
