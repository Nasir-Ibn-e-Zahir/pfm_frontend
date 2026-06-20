import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesService } from '../services/salesService';
import toast from 'react-hot-toast';

export const useSales = () => {
  const queryClient = useQueryClient();

  const salesQuery = useQuery({
    queryKey: ['sales'],
    queryFn: salesService.getAll,
  });

  const createSale = useMutation({
    mutationFn: salesService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      toast.success('Sale recorded successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to record sale';
      toast.error(message);
    },
  });

  const updateSale = useMutation({
    mutationFn: ({ id, data }) => salesService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      toast.success('Sale updated successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to update sale';
      toast.error(message);
    },
  });

  const deleteSale = useMutation({
    mutationFn: salesService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      toast.success('Sale deleted successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to delete sale';
      toast.error(message);
    },
  });

  return {
    sales: salesQuery.data?.data || [],
    isLoading: salesQuery.isLoading,
    isError: salesQuery.isError,
    error: salesQuery.error,
    createSale,
    updateSale,
    deleteSale,
  };
};

export const useCustomerLedger = (customerId) => {
  return useQuery({
    queryKey: ['ledger', customerId],
    queryFn: () => salesService.getLedger(customerId),
    enabled: !!customerId,
  });
};