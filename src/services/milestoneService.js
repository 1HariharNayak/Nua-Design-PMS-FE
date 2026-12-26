import { apiClient } from './apiClient';

export const milestoneService = {
  async list(params = {}) {
    const response = await apiClient.get('/milestones', { params });
    return response.data;
  },
  async create(payload) {
    const response = await apiClient.post('/milestones', payload);
    return response.data;
  },
  async update(id, payload) {
    const response = await apiClient.patch(`/milestones/${id}`, payload);
    return response.data;
  },
  async complete(id) {
    const response = await apiClient.post(`/milestones/${id}/complete`);
    return response.data;
  },
  async delete(id) {
    const response = await apiClient.delete(`/milestones/${id}`);
    return response.data;
  },
};
