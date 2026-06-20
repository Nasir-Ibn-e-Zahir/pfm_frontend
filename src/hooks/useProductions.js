import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productionService } from '../services/productionService';
import toast from 'react-hot-toast';

export const useProductions = () => {
  const queryClient = useQueryClient();

  const productionsQuery = useQuery({
    queryKey: ['productions'],
    queryFn: productionService.getAll,
  });

  const createProduction = useMutation({
    mutationFn: productionService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Production record added!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to add production';
      toast.error(message);
    },
  });

  const updateProduction = useMutation({
    mutationFn: ({ id, data }) => productionService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Production record updated!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to update production';
      toast.error(message);
    },
  });

  const deleteProduction = useMutation({
    mutationFn: productionService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Production record deleted!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to delete production';
      toast.error(message);
    },
  });

  return {
    productions: productionsQuery.data?.data || [],
    isLoading: productionsQuery.isLoading,
    isError: productionsQuery.isError,
    error: productionsQuery.error,
    createProduction,
    updateProduction,
    deleteProduction,
  };
};