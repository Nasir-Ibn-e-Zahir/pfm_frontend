import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboardService';

export const useDashboard = (period = 'all') => {
  return useQuery({
    queryKey: ['dashboard', period],
    queryFn: () => dashboardService.getDashboard(period),
    refetchInterval: 30000,
    select: (data) => data.data,
  });
};

export const useProductionTrends = (days = 30) => {
  return useQuery({
    queryKey: ['productionTrends', days],
    queryFn: () => dashboardService.getProductionTrends(days),
    select: (data) => data.data,
  });
};

export const useTodayStats = () => {
  return useQuery({
    queryKey: ['todayStats'],
    queryFn: () => dashboardService.getTodayStats(),
    select: (data) => data.data,
  });
};