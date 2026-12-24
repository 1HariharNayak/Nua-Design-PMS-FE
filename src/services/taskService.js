import { apiClient } from './apiClient';

export const taskService = {
  async list(params = {}) {
    const response = await apiClient.get('/tasks', { params });
    return response.data;
  },
  async get(id) {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },
  async create(payload) {
    const response = await apiClient.post('/tasks', payload);
    return response.data;
  },
  async update(id, payload) {
    const response = await apiClient.patch(`/tasks/${id}`, payload);
    return response.data;
  },
  async review(id, decision, remark) {
    const response = await apiClient.post(`/tasks/${id}/review`, { decision, remark });
    return response.data;
  },
  async assign(id, assignedTo, remark) {
    const response = await apiClient.patch(`/tasks/${id}/assign`, { assignedTo, remark });
    return response.data;
  },
  async activity(id) { const response = await apiClient.get(`/tasks/${id}/activity`); return response.data; },
  async discussion(id, params = {}) { const response = await apiClient.get(`/tasks/${id}/discussion`, { params }); return response.data; },
  async postMessage(id, payload) { const response = await apiClient.post(`/tasks/${id}/discussion`, payload); return response.data; },
  async markDiscussionRead(id) { const response = await apiClient.post(`/tasks/${id}/discussion/read`); return response.data; },
  async files(id) { const response = await apiClient.get(`/tasks/${id}/files`); return response.data; },
  async uploadFile(id, file) {
    const form = new FormData(); form.append('file', file);
    const response = await apiClient.post(`/tasks/${id}/files`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return response.data;
  },
  async downloadFile(id, fileId) { const response = await apiClient.get(`/tasks/${id}/files/${fileId}`, { responseType: 'blob' }); return response.data; },
  async deleteFile(id, fileId) { const response = await apiClient.delete(`/tasks/${id}/files/${fileId}`); return response.data; },
};
