import api from '@/lib/axios';

export const flockService = {
  getAll: () => api.get('/flocks'),
  getById: (id) => api.get(`/flocks/${id}`),
  create: (data) => api.post('/flocks', data),
  update: (id, data) => api.put(`/flocks/${id}`, data),
  delete: (id) => api.delete(`/flocks/${id}`),
};