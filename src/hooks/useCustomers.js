import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../services/customerService';
import toast from 'react-hot-toast';

export const useCustomers = () => {
  const queryClient = useQueryClient();

  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: customerService.getAll,
  });

  const createCustomer = useMutation({
    mutationFn: customerService.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer created successfully!');
      return data;
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to create customer';
      toast.error(message);
    },
  });

  const updateCustomer = useMutation({
    mutationFn: ({ id, data }) => customerService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer updated successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to update customer';
      toast.error(message);
    },
  });

  const deleteCustomer = useMutation({
    mutationFn: customerService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer deleted successfully!');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to delete customer';
      toast.error(message);
    },
  });

  return {
    customers: customersQuery.data?.data || [],
    isLoading: customersQuery.isLoading,
    isError: customersQuery.isError,
    error: customersQuery.error,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
};