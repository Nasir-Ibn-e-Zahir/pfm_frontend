import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { farmService } from '@/services/farmService'
import { Save, Settings as SettingsIcon, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const farmSchema = z.object({
  farmName: z.string().min(2, 'Farm name is required').max(100),
  ownerName: z.string().min(2, 'Owner name is required').max(100),
  phone: z.string().min(10, 'Valid phone required').max(15),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().max(200).optional(),
  initialHens: z.coerce.number().min(1, 'Must have at least 1 hen').max(100000),
  startDate: z.string().min(1, 'Start date is required'),
  breed: z.string().optional(),
  housingType: z.enum(['cage', 'deep_litter', 'free_range', 'battery', 'slatted_floor']),
  totalSheds: z.coerce.number().min(1).max(50).default(1),
  bagWeight: z.coerce.number().min(1).max(100).default(50),
  currency: z.enum(['PKR', 'INR', 'USD', 'EUR', 'GBP', 'BDT']).default('PKR'),
})

export default function Settings() {
  const queryClient = useQueryClient()

  const { data: farmData, isLoading } = useQuery({
    queryKey: ['farmSettings'],
    queryFn: farmService.get,
    select: (data) => data.data,
  })

  const saveMutation = useMutation({
    mutationFn: farmService.createOrUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farmSettings'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Settings saved successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save settings', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(farmSchema),
    defaultValues: {
      farmName: '',
      ownerName: '',
      phone: '',
      email: '',
      address: '',
      initialHens: 1000,
      startDate: '',
      breed: 'Layer - White Leghorn',
      housingType: 'cage',
      totalSheds: 1,
      bagWeight: 50,
      currency: 'PKR',
    },
  })

  useEffect(() => {
    if (farmData) {
      reset({
        farmName: farmData.farmName || '',
        ownerName: farmData.ownerName || '',
        phone: farmData.phone || '',
        email: farmData.email || '',
        address: farmData.address || '',
        initialHens: farmData.initialHens || 1000,
        startDate: farmData.startDate ? new Date(farmData.startDate).toISOString().split('T')[0] : '',
        breed: farmData.breed || 'Layer - White Leghorn',
        housingType: farmData.housingType || 'cage',
        totalSheds: farmData.totalSheds || 1,
        bagWeight: farmData.bagWeight || 50,
        currency: farmData.currency || 'PKR',
      })
    }
  }, [farmData, reset])

  const onSubmit = async (data) => {
    saveMutation.mutate(data)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-display">Farm Settings</h1>
        <p className="text-gray-500 mt-1">Configure your farm details and preferences</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-xl flex items-center justify-center">
            <SettingsIcon className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Farm Information</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Farm Name *</label>
              <input type="text" {...register('farmName')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="My Poultry Farm" />
              {errors.farmName && <p className="text-red-500 text-xs mt-1">{errors.farmName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Owner Name *</label>
              <input type="text" {...register('ownerName')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Farm Owner" />
              {errors.ownerName && <p className="text-red-500 text-xs mt-1">{errors.ownerName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone *</label>
              <input type="text" {...register('phone')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="+92-XXXXXXXXXX" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" {...register('email')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="farm@example.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
            <textarea {...register('address')} rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" placeholder="Farm address..." />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Initial Hens *</label>
              <input type="number" {...register('initialHens')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {errors.initialHens && <p className="text-red-500 text-xs mt-1">{errors.initialHens.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date *</label>
              <input type="date" {...register('startDate')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Breed</label>
              <select {...register('breed')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="Layer - White Leghorn">White Leghorn</option>
                <option value="Layer - Rhode Island Red">Rhode Island Red</option>
                <option value="Layer - ISA Brown">ISA Brown</option>
                <option value="Layer - Hy-Line Brown">Hy-Line Brown</option>
                <option value="Broiler - Cobb 500">Cobb 500</option>
                <option value="Broiler - Ross 308">Ross 308</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Housing Type</label>
              <select {...register('housingType')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="cage">Cage</option>
                <option value="deep_litter">Deep Litter</option>
                <option value="free_range">Free Range</option>
                <option value="battery">Battery</option>
                <option value="slatted_floor">Slatted Floor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Sheds</label>
              <input type="number" {...register('totalSheds')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Bag Weight (kg)</label>
              <input type="number" {...register('bagWeight')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Currency</label>
            <select {...register('currency')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="PKR">PKR - Pakistani Rupee</option>
              <option value="INR">INR - Indian Rupee</option>
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="GBP">GBP - British Pound</option>
              <option value="BDT">BDT - Bangladeshi Taka</option>
            </select>
          </div>

          <div className="flex justify-end pt-4 border-t">
            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg shadow-emerald-200 disabled:opacity-50 flex items-center"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <Save className="h-5 w-5 mr-2" />
              )}
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}