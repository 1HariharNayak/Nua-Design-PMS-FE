import { apiClient } from './apiClient';

export const projectService = {
  async list(params = {}) {
    const response = await apiClient.get('/projects', { params });
    return response.data;
  },
  async get(id) {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
  },
  async create(payload) {
    const response = await apiClient.post('/projects', payload);
    return response.data;
  },
  async update(id, payload) {
    const response = await apiClient.patch(`/projects/${id}`, payload);
    return response.data;
  },
  async submitForApproval(id) {
    const response = await apiClient.post(`/projects/${id}/submit`);
    return response.data;
  },
  async approve(id) {
    const response = await apiClient.post(`/projects/${id}/approve`);
    return response.data;
  },
  async reject(id, reason) {
    const response = await apiClient.post(`/projects/${id}/reject`, { reason });
    return response.data;
  },
  async updateStatus(id, status, remark) {
    const response = await apiClient.patch(`/projects/${id}/status`, { status, remark });
    return response.data;
  },
  async delete(id, remark) {
    const response = await apiClient.delete(`/projects/${id}`, { data: { remark } });
    return response.data;
  },
  async reopen(id) {
    const response = await apiClient.post(`/projects/${id}/reopen`);
    return response.data;
  },
};
