import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesService } from '@/services/salesService';
import toast from 'react-hot-toast';

export const useSales = () => {
  const queryClient = useQueryClient();

  const salesQuery = useQuery({
    queryKey: ['sales'],
    queryFn: salesService.getAll,
    select: (data) => data.data,
  });

  

  const createSale = useMutation({
    mutationFn: salesService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Sale recorded successfully!', {
        icon: '💰',
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to record sale', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });

  const updateSale = useMutation({
    mutationFn: ({ id, data }) => salesService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Sale updated successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update sale', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });

  const deleteSale = useMutation({
    mutationFn: salesService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Sale deleted successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete sale', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });

  return {
    sales: salesQuery.data || [],
    isLoading: salesQuery.isLoading,
    isError: salesQuery.isError,
    error: salesQuery.error,
    createSale,
    updateSale,
    deleteSale,
  };
};

export const useCreateSale = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: salesService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Sale recorded successfully!', {
        icon: '💰',
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to record sale', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });
};

export const useUpdateSale = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }) => salesService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Sale updated successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update sale', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      });
    },
  });
};