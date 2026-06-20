import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { farmService } from '../services/farmService';
import toast from 'react-hot-toast';

export const useFarmSettings = () => {
  const queryClient = useQueryClient();

  const farmQuery = useQuery({
    queryKey: ['farmSettings'],
    queryFn: farmService.get,
  });

  const saveFarm = useMutation({
    mutationFn: farmService.createOrUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farmSettings'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Farm settings saved!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to save farm settings';
      toast.error(message);
    },
  });

  return {
    farm: farmQuery.data?.data || null,
    isLoading: farmQuery.isLoading,
    isError: farmQuery.isError,
    saveFarm,
  };
};