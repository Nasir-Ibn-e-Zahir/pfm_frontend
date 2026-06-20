import api from '../lib/axios';

export const farmService = {
  get: () => api.get('/farm-settings'),
  createOrUpdate: (data) => api.post('/farm-settings', data),
};