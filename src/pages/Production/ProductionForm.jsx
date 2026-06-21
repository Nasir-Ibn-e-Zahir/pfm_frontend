import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateProduction, useUpdateProduction } from '@/hooks/useProductions'
import { productionToEggs, eggsToProduction } from '@/lib/utils'
import { X, Calculator, Egg } from 'lucide-react'

const productionSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  stacks: z.coerce.number().min(0, 'Must be 0 or more').max(1000, 'Too many stacks'),
  crates: z.coerce.number().min(0, 'Must be 0 or more').max(100, 'Too many crates'),
  looseEggs: z.coerce.number().min(0, 'Must be 0 or more').max(29, 'Max 29 loose eggs'),
  feedQuantity: z.coerce.number().min(0, 'Feed quantity required'),
  feedUnit: z.enum(['bags', 'kg', 'grams']),
  diedHens: z.coerce.number().min(0, 'Must be 0 or more').default(0),
  culledHens: z.coerce.number().min(0, 'Must be 0 or more').default(0),
  brokenEggs: z.coerce.number().min(0).default(0),
  weather: z.enum(['sunny', 'cloudy', 'rainy', 'hot', 'cold', 'normal']).default('normal'),
  notes: z.string().optional(),
})

export default function ProductionForm({ production, onClose }) {
  const createProduction = useCreateProduction()
  const updateProduction = useUpdateProduction()
  const isEditing = !!production
  const [preview, setPreview] = useState({ totalEggs: 0, formatted: '0.0.0' })

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productionSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      stacks: 0,
      crates: 0,
      looseEggs: 0,
      feedQuantity: 0,
      feedUnit: 'kg',
      diedHens: 0,
      culledHens: 0,
      brokenEggs: 0,
      weather: 'normal',
      notes: '',
    },
  })

  const stacks = watch('stacks')
  const crates = watch('crates')
  const looseEggs = watch('looseEggs')

  useEffect(() => {
    const totalEggs = productionToEggs(stacks, crates, looseEggs)
    const formatted = eggsToProduction(totalEggs)
    setPreview({ totalEggs, formatted: formatted.formatted })
  }, [stacks, crates, looseEggs])

  useEffect(() => {
    if (production) {
      const prod = eggsToProduction(production.totalEggs)
      reset({
        date: new Date(production.date).toISOString().split('T')[0],
        stacks: prod.stacks,
        crates: prod.crates,
        looseEggs: prod.looseEggs,
        feedQuantity: production.feedQuantity,
        feedUnit: production.feedUnit,
        diedHens: production.diedHens,
        culledHens: production.culledHens || 0,
        brokenEggs: production.brokenEggs || 0,
        weather: production.weather || 'normal',
        notes: production.notes || '',
      })
    }
  }, [production, reset])

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await updateProduction.mutateAsync({ id: production._id, data })
      } else {
        await createProduction.mutateAsync(data)
      }
      onClose()
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center">
              <Egg className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? 'Edit Production' : 'Add Production'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date *</label>
            <input type="date" {...register('date')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
          </div>

          {/* Production Format */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <label className="block text-sm font-medium text-gray-700">Production (Stacks . Crates . Eggs)</label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Stacks (360 eggs)</label>
                <input type="number" {...register('stacks')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Crates (30 eggs)</label>
                <input type="number" {...register('crates')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Loose Eggs</label>
                <input type="number" {...register('looseEggs')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
            </div>
            {preview.totalEggs > 0 && (
              <div className="flex items-center space-x-2 text-sm bg-emerald-50 text-emerald-700 px-4 py-3 rounded-lg">
                <Calculator className="h-4 w-4" />
                <span>Total: <strong>{preview.totalEggs.toLocaleString()} eggs</strong></span>
                <span className="text-emerald-500">|</span>
                <span>Format: <strong>{preview.formatted}</strong></span>
              </div>
            )}
          </div>

          {/* Feed */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Feed Quantity *</label>
              <input type="number" step="0.01" {...register('feedQuantity')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {errors.feedQuantity && <p className="text-red-500 text-xs mt-1">{errors.feedQuantity.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Feed Unit *</label>
              <select {...register('feedUnit')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="kg">Kilograms (kg)</option>
                <option value="bags">Bags (50kg)</option>
                <option value="grams">Grams</option>
              </select>
            </div>
          </div>

          {/* Mortality & Quality */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Died Hens</label>
              <input type="number" {...register('diedHens')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Culled Hens</label>
              <input type="number" {...register('culledHens')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Broken Eggs</label>
              <input type="number" {...register('brokenEggs')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl" />
            </div>
          </div>

          {/* Weather */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Weather</label>
            <select {...register('weather')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl">
              <option value="normal">Normal</option>
              <option value="sunny">Sunny</option>
              <option value="cloudy">Cloudy</option>
              <option value="rainy">Rainy</option>
              <option value="hot">Hot</option>
              <option value="cold">Cold</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl resize-none" placeholder="Any observations..." />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg shadow-emerald-200 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Production' : 'Add Production'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}