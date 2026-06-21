import api from '@/lib/axios';

export const dashboardService = {
  getDashboard: (period = 'all') => api.get(`/dashboard?period=${period}`),
  getStats: () => api.get('/dashboard/stats'),
  getProductionTrends: (days = 30) => api.get(`/production/trends?days=${days}`),
  getTodayStats: () => api.get('/production/today'),
  getComparison: () => api.get('/production/comparison'),
};