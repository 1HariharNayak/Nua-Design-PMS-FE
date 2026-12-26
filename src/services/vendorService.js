import { apiClient } from './apiClient';

export const vendorService = {
  async list(params = {}) {
    const response = await apiClient.get('/vendors', { params });
    return response.data;
  },
  async get(id) {
    const response = await apiClient.get(`/vendors/${id}`);
    return response.data;
  },
  async create(payload) {
    const response = await apiClient.post('/vendors', payload);
    return response.data;
  },
  async update(id, payload) {
    const response = await apiClient.patch(`/vendors/${id}`, payload);
    return response.data;
  },
  async updateStatus(id, status) {
    const response = await apiClient.patch(`/vendors/${id}/status`, { status });
    return response.data;
  },
};
