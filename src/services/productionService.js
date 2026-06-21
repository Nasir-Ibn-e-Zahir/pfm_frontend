import api from '@/lib/axios';

export const productionService = {
  getAll: (params) => api.get('/production', { params }),
  getById: (id) => api.get(`/production/${id}`),
  create: (data) => api.post('/production', data),
  update: (id, data) => api.put(`/production/${id}`, data),
  delete: (id) => api.delete(`/production/${id}`),
  getTrends: (days) => api.get(`/production/trends?days=${days}`),
  getToday: () => api.get('/production/today'),
};