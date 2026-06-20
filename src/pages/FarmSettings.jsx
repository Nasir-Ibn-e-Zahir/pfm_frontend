import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFarmSettings } from '../hooks/useFarmSettings';
import { formatDateInput } from '../lib/utils';
import { Save, Settings } from 'lucide-react';

const farmSchema = z.object({
  farmName: z.string().min(2, 'Farm name is required'),
  initialHens: z.coerce.number().min(1, 'Must have at least 1 hen'),
  startDate: z.string().min(1, 'Start date is required'),
});

export default function FarmSettings() {
  const { farm, isLoading, saveFarm } = useFarmSettings();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(farmSchema),
    defaultValues: {
      farmName: '',
      initialHens: 0,
      startDate: '',
    },
  });

  useEffect(() => {
    if (farm) {
      reset({
        farmName: farm.farmName || '',
        initialHens: farm.initialHens || 0,
        startDate: formatDateInput(farm.startDate) || '',
      });
    }
  }, [farm, reset]);

  const onSubmit = async (data) => {
    await saveFarm.mutateAsync(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Farm Settings</h1>
        <p className="text-gray-500 mt-1">Configure your farm details</p>
      </div>

      <div className="card">
        <div className="flex items-center mb-6">
          <Settings className="h-6 w-6 text-gray-400 mr-3" />
          <h2 className="text-lg font-semibold">Farm Information</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Farm Name *
            </label>
            <input
              type="text"
              {...register('farmName')}
              className="input-field"
              placeholder="My Poultry Farm"
            />
            {errors.farmName && (
              <p className="text-red-500 text-sm mt-1">{errors.farmName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Initial Number of Hens *
            </label>
            <input
              type="number"
              {...register('initialHens')}
              className="input-field"
              placeholder="1000"
            />
            {errors.initialHens && (
              <p className="text-red-500 text-sm mt-1">{errors.initialHens.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date *
            </label>
            <input
              type="date"
              {...register('startDate')}
              className="input-field"
            />
            {errors.startDate && (
              <p className="text-red-500 text-sm mt-1">{errors.startDate.message}</p>
            )}
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="btn-primary flex items-center"
            >
              <Save className="h-5 w-5 mr-2" />
              {isSubmitting ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      {farm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Current Farm Info</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Farm Name</span>
              <span className="font-medium">{farm.farmName}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Initial Hens</span>
              <span className="font-medium">{farm.initialHens}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Start Date</span>
              <span className="font-medium">{formatDateInput(farm.startDate)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}