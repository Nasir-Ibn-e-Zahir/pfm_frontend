import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { flockService } from '@/services/flockService'
import { X, Users } from 'lucide-react'
import toast from 'react-hot-toast'

const flockSchema = z.object({
  flockName: z.string().min(2, 'Flock name required').max(50),
  breed: z.string().min(2, 'Breed required'),
  quantity: z.coerce.number().min(1, 'Must have at least 1 bird').max(50000),
  arrivalDate: z.string().min(1, 'Arrival date required'),
  initialAgeInWeeks: z.coerce.number().min(0).max(100).default(18),
  source: z.string().max(100).optional(),
  costPerBird: z.coerce.number().min(0, 'Cost required'),
  status: z.enum(['active', 'sold', 'culled', 'completed', 'quarantine']).default('active'),
  notes: z.string().max(500).optional(),
})

export default function FlockForm({ flock, onClose }) {
  const isEditing = !!flock
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: flockService.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['flocks'] }); toast.success('Flock added!', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }); onClose(); },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => flockService.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['flocks'] }); toast.success('Flock updated!', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }); onClose(); },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }),
  })

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(flockSchema),
    defaultValues: { flockName: '', breed: '', quantity: 0, arrivalDate: new Date().toISOString().split('T')[0], initialAgeInWeeks: 18, source: '', costPerBird: 0, status: 'active', notes: '' },
  })

  const quantity = watch('quantity')
  const costPerBird = watch('costPerBird')
  const totalCost = (quantity || 0) * (costPerBird || 0)

  useEffect(() => {
    if (flock) {
      reset({
        flockName: flock.flockName || '', breed: flock.breed || '', quantity: flock.quantity || 0,
        arrivalDate: flock.arrivalDate ? new Date(flock.arrivalDate).toISOString().split('T')[0] : '',
        initialAgeInWeeks: flock.initialAgeInWeeks || 18, source: flock.source || '',
        costPerBird: flock.costPerBird || 0, status: flock.status || 'active', notes: flock.notes || '',
      })
    }
  }, [flock, reset])

  const onSubmit = (data) => {
    if (isEditing) { updateMutation.mutate({ id: flock._id, data }) }
    else { createMutation.mutate(data) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center"><Users className="h-5 w-5 text-white" /></div>
            <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Flock' : 'Add Flock'}</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Flock Name *</label>
              <input type="text" {...register('flockName')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="Batch A" />
              {errors.flockName && <p className="text-red-500 text-xs mt-1">{errors.flockName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Breed *</label>
              <input type="text" {...register('breed')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="White Leghorn" />
              {errors.breed && <p className="text-red-500 text-xs mt-1">{errors.breed.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
              <input type="number" {...register('quantity')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" />
              {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cost/Bird (Rs) *</label>
              <input type="number" step="0.01" {...register('costPerBird')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" />
              {errors.costPerBird && <p className="text-red-500 text-xs mt-1">{errors.costPerBird.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Cost</label>
              <input type="text" value={formatCurrency(totalCost)} disabled className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 font-semibold" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Date *</label>
              <input type="date" {...register('arrivalDate')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" />
              {errors.arrivalDate && <p className="text-red-500 text-xs mt-1">{errors.arrivalDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Initial Age (weeks)</label>
              <input type="number" {...register('initialAgeInWeeks')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
            <input type="text" {...register('source')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="Hatchery name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select {...register('status')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="active">Active</option>
              <option value="sold">Sold</option>
              <option value="culled">Culled</option>
              <option value="completed">Completed</option>
              <option value="quarantine">Quarantine</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl hover:from-teal-600 hover:to-teal-700 font-medium shadow-lg shadow-teal-200 disabled:opacity-50">
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Flock' : 'Add Flock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}