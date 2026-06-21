import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productionService } from '@/services/productionService';
import toast from 'react-hot-toast';

export const useProductions = (params) => {
  return useQuery({
    queryKey: ['productions', params],
    queryFn: () => productionService.getAll(params),
    select: (data) => data.data,
  });
};

export const useCreateProduction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: productionService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Production record added successfully!', {
        icon: '🥚',
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add production', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });
};

export const useUpdateProduction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }) => productionService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Production record updated!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });
};

export const useDeleteProduction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: productionService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Production record deleted!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });
};