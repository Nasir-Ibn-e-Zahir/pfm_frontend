import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salesService } from '@/services/salesService';
import toast from 'react-hot-toast';

export const useSales = () => {
  return useQuery({
    queryKey: ['sales'],
    queryFn: salesService.getAll,
    select: (data) => data.data,
  });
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