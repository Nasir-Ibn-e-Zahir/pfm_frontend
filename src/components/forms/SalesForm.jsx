import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSales } from '../../hooks/useSales';
import { useCustomers } from '../../hooks/useCustomers';
import { formatDateInput } from '../../lib/utils';
import { X, Calculator } from 'lucide-react';

const saleSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  customerId: z.string().min(1, 'Customer is required'),
  cratesSold: z.coerce.number().min(0, 'Must be 0 or more'),
  pricePerCrate: z.coerce.number().min(0, 'Must be 0 or more'),
  paidAmount: z.coerce.number().min(0, 'Must be 0 or more'),
});

export default function SaleForm({ sale, onClose }) {
  const { createSale, updateSale } = useSales();
  const { customers } = useCustomers();
  const isEditing = !!sale;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      date: formatDateInput(new Date()),
      customerId: '',
      cratesSold: 0,
      pricePerCrate: 0,
      paidAmount: 0,
    },
  });

  const cratesSold = watch('cratesSold');
  const pricePerCrate = watch('pricePerCrate');
  const paidAmount = watch('paidAmount');

  const totalAmount = cratesSold * pricePerCrate;
  const remainingAmount = totalAmount - paidAmount;

  useEffect(() => {
    if (sale) {
      reset({
        date: formatDateInput(sale.date),
        customerId: sale.customerId?._id || sale.customerId,
        cratesSold: sale.cratesSold,
        pricePerCrate: sale.pricePerCrate,
        paidAmount: sale.paidAmount,
      });
    }
  }, [sale, reset]);

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await updateSale.mutateAsync({ id: sale._id, data });
      } else {
        await createSale.mutateAsync(data);
      }
      onClose();
    } catch (error) {
      // Error handled in hooks
      console.log(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">
            {isEditing ? 'Edit Sale' : 'Record Sale'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date *
            </label>
            <input type="date" {...register('date')} className="input-field" />
            {errors.date && (
              <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer *
            </label>
            <select {...register('customerId')} className="input-field">
              <option value="">Select Customer</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} - {c.phone}
                </option>
              ))}
            </select>
            {errors.customerId && (
              <p className="text-red-500 text-sm mt-1">{errors.customerId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Crates Sold *
              </label>
              <input
                type="number"
                step="0.01"
                {...register('cratesSold')}
                className="input-field"
              />
              {errors.cratesSold && (
                <p className="text-red-500 text-sm mt-1">{errors.cratesSold.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price/Crate *
              </label>
              <input
                type="number"
                step="0.01"
                {...register('pricePerCrate')}
                className="input-field"
              />
              {errors.pricePerCrate && (
                <p className="text-red-500 text-sm mt-1">{errors.pricePerCrate.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Paid Amount *
            </label>
            <input
              type="number"
              step="0.01"
              {...register('paidAmount')}
              className="input-field"
            />
            {errors.paidAmount && (
              <p className="text-red-500 text-sm mt-1">{errors.paidAmount.message}</p>
            )}
          </div>

          {/* Calculation Preview */}
          {(totalAmount > 0) && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex items-center text-sm">
                <Calculator className="h-4 w-4 mr-2 text-gray-500" />
                <span className="font-medium">Calculation Preview</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Amount:</span>
                <span className="font-medium">₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Remaining:</span>
                <span className={`font-medium ${remainingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  ₹{remainingAmount.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Record Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}