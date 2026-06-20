import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProductions } from '../../hooks/useProductions';
import { productionToEggs, eggsToProduction, formatDateInput } from '../../lib/utils';
import { X, Calculator } from 'lucide-react';

const productionSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  production: z.string().regex(/^\d+\.\d+\.\d+$/, 'Format must be: stacks.crates.eggs (e.g., 2.5.10)'),
  feedQuantity: z.coerce.number().min(0, 'Must be 0 or more'),
  feedUnit: z.enum(['bags', 'kg', 'grams']),
  diedHens: z.coerce.number().min(0, 'Must be 0 or more').default(0),
});

export default function ProductionForm({ production, onClose }) {
  const { createProduction, updateProduction } = useProductions();
  const isEditing = !!production;
  const [previewEggs, setPreviewEggs] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productionSchema),
    defaultValues: {
      date: formatDateInput(new Date()),
      production: '0.0.0',
      feedQuantity: 0,
      feedUnit: 'kg',
      diedHens: 0,
    },
  });

  const productionValue = watch('production');

  useEffect(() => {
    try {
      const eggs = productionToEggs(productionValue);
      setPreviewEggs(eggs || 0);
    } catch {
      setPreviewEggs(0);
    }
  }, [productionValue]);

  useEffect(() => {
    if (production) {
      reset({
        date: formatDateInput(production.date),
        production: eggsToProduction(production.eggs),
        feedQuantity: production.feedQuantity,
        feedUnit: production.feedUnit,
        diedHens: production.diedHens,
      });
    }
  }, [production, reset]);

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await updateProduction.mutateAsync({ id: production._id, data });
      } else {
        await createProduction.mutateAsync(data);
      }
      onClose();
    } catch (error) {
      // Error handled in hooks
      console.log(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
          <h2 className="text-lg font-semibold">
            {isEditing ? 'Edit Production' : 'Add Production'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date *
            </label>
            <input
              type="date"
              {...register('date')}
              className="input-field"
            />
            {errors.date && (
              <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Production (stacks.crates.eggs) *
            </label>
            <input
              type="text"
              {...register('production')}
              className="input-field"
              placeholder="e.g., 2.5.10"
            />
            {errors.production && (
              <p className="text-red-500 text-sm mt-1">{errors.production.message}</p>
            )}
            {previewEggs > 0 && (
              <div className="mt-2 flex items-center text-sm text-blue-600 bg-blue-50 px-3 py-2 rounded">
                <Calculator className="h-4 w-4 mr-2" />
                Total: <span className="font-bold ml-1">{previewEggs.toLocaleString()} eggs</span>
                <span className="ml-2 text-xs">({Math.floor(previewEggs/360)} stacks, {Math.floor((previewEggs%360)/30)} crates, {previewEggs%30} eggs)</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Feed Quantity *
              </label>
              <input
                type="number"
                step="0.01"
                {...register('feedQuantity')}
                className="input-field"
              />
              {errors.feedQuantity && (
                <p className="text-red-500 text-sm mt-1">{errors.feedQuantity.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Feed Unit *
              </label>
              <select {...register('feedUnit')} className="input-field">
                <option value="kg">Kg</option>
                <option value="bags">Bags</option>
                <option value="grams">Grams</option>
              </select>
              {errors.feedUnit && (
                <p className="text-red-500 text-sm mt-1">{errors.feedUnit.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Died Hens
            </label>
            <input
              type="number"
              {...register('diedHens')}
              className="input-field"
            />
            {errors.diedHens && (
              <p className="text-red-500 text-sm mt-1">{errors.diedHens.message}</p>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}