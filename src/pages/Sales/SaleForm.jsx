import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateSale } from '@/hooks/useSales'
import { useCustomers } from '@/hooks/useCustomers'
import { X, ShoppingCart, Calculator, User } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const saleSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  customerId: z.string().min(1, 'Customer is required'),
  cratesSold: z.coerce.number().min(0, 'Must be 0 or more').default(0),
  pricePerCrate: z.coerce.number().min(0, 'Price required').default(0),
  looseEggsSold: z.coerce.number().min(0, 'Must be 0 or more').default(0),
  pricePerEgg: z.coerce.number().min(0, 'Price required').default(0),
  discount: z.coerce.number().min(0, 'Cannot be negative').default(0),
  paidAmount: z.coerce.number().min(0, 'Must be 0 or more').default(0),
  paymentMethod: z.enum(['cash', 'bank_transfer', 'credit', 'cheque', 'upi', 'other']).default('cash'),
  paymentStatus: z.enum(['paid', 'partial', 'pending']).default('pending'),
  notes: z.string().max(500, 'Notes too long').optional(),
})

export default function SaleForm({ sale, onClose }) {
  const createSale = useCreateSale()
  const { data: customers } = useCustomers()
  const isEditing = !!sale
  const [preview, setPreview] = useState({
    totalCrateAmount: 0,
    totalEggAmount: 0,
    subtotal: 0,
    totalAmount: 0,
    remainingAmount: 0,
    totalEggs: 0
  })

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      customerId: '',
      cratesSold: 0,
      pricePerCrate: 0,
      looseEggsSold: 0,
      pricePerEgg: 0,
      discount: 0,
      paidAmount: 0,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      notes: '',
    },
  })

  // Watch fields for live calculation
  const cratesSold = watch('cratesSold')
  const pricePerCrate = watch('pricePerCrate')
  const looseEggsSold = watch('looseEggsSold')
  const pricePerEgg = watch('pricePerEgg')
  const discount = watch('discount')
  const paidAmount = watch('paidAmount')

  // Live calculation preview
  useEffect(() => {
    const totalCrateAmount = (cratesSold || 0) * (pricePerCrate || 0)
    const totalEggAmount = (looseEggsSold || 0) * (pricePerEgg || 0)
    const subtotal = totalCrateAmount + totalEggAmount
    const totalAmount = subtotal - (discount || 0)
    const remainingAmount = totalAmount - (paidAmount || 0)
    const totalEggs = ((cratesSold || 0) * 30) + (looseEggsSold || 0)

    setPreview({
      totalCrateAmount,
      totalEggAmount,
      subtotal,
      totalAmount: Math.max(0, totalAmount),
      remainingAmount,
      totalEggs
    })
  }, [cratesSold, pricePerCrate, looseEggsSold, pricePerEgg, discount, paidAmount])

  useEffect(() => {
    if (sale) {
      reset({
        date: new Date(sale.date).toISOString().split('T')[0],
        customerId: sale.customerId?._id || sale.customerId || '',
        cratesSold: sale.cratesSold || 0,
        pricePerCrate: sale.pricePerCrate || 0,
        looseEggsSold: sale.looseEggsSold || 0,
        pricePerEgg: sale.pricePerEgg || 0,
        discount: sale.discount || 0,
        paidAmount: sale.paidAmount || 0,
        paymentMethod: sale.paymentMethod || 'cash',
        paymentStatus: sale.paymentStatus || 'pending',
        notes: sale.notes || '',
      })
    }
  }, [sale, reset])

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        // Update functionality can be added here
        console.log('Update sale:', data)
      } else {
        await createSale.mutateAsync(data)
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
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? 'Edit Sale' : 'Record Sale'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              {...register('date')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.date && (
              <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
            )}
          </div>

          {/* Customer */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Customer <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                {...register('customerId')}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
              >
                <option value="">Select Customer</option>
                {customers?.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} - {c.phone}
                  </option>
                ))}
              </select>
            </div>
            {errors.customerId && (
              <p className="text-red-500 text-xs mt-1">{errors.customerId.message}</p>
            )}
          </div>

          {/* Crate Sales */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Crate Sales</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Crates Sold</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('cratesSold')}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
                {errors.cratesSold && (
                  <p className="text-red-500 text-xs mt-1">{errors.cratesSold.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Price per Crate (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('pricePerCrate')}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
                {errors.pricePerCrate && (
                  <p className="text-red-500 text-xs mt-1">{errors.pricePerCrate.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Loose Egg Sales */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Loose Egg Sales</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Loose Eggs Sold</label>
                <input
                  type="number"
                  {...register('looseEggsSold')}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
                {errors.looseEggsSold && (
                  <p className="text-red-500 text-xs mt-1">{errors.looseEggsSold.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Price per Egg (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('pricePerEgg')}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
                {errors.pricePerEgg && (
                  <p className="text-red-500 text-xs mt-1">{errors.pricePerEgg.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Discount & Payment */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Discount (₹)</label>
              <input
                type="number"
                step="0.01"
                {...register('discount')}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
              {errors.discount && (
                <p className="text-red-500 text-xs mt-1">{errors.discount.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Paid Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                {...register('paidAmount')}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
              {errors.paidAmount && (
                <p className="text-red-500 text-xs mt-1">{errors.paidAmount.message}</p>
              )}
            </div>
          </div>

          {/* Payment Method & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method</label>
              <select
                {...register('paymentMethod')}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="credit">Credit</option>
                <option value="cheque">Cheque</option>
                <option value="upi">UPI</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select
                {...register('paymentStatus')}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          {/* Calculation Preview */}
          {(preview.subtotal > 0) && (
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4 space-y-2">
              <div className="flex items-center space-x-2 text-sm font-medium text-blue-700 mb-3">
                <Calculator className="h-4 w-4" />
                <span>Calculation Preview</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Eggs:</span>
                  <span className="font-medium">{preview.totalEggs} eggs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Crate Amount:</span>
                  <span className="font-medium">{formatCurrency(preview.totalCrateAmount)}</span>
                </div>
                {preview.totalEggAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Egg Amount:</span>
                    <span className="font-medium">{formatCurrency(preview.totalEggAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-blue-200 pt-2">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold">{formatCurrency(preview.subtotal)}</span>
                </div>
                {preview.discount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Discount:</span>
                    <span>-{formatCurrency(preview.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-blue-200 pt-2">
                  <span className="text-gray-800 font-medium">Total Amount:</span>
                  <span className="font-bold text-blue-700">{formatCurrency(preview.totalAmount)}</span>
                </div>
                {preview.paidAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Paid:</span>
                    <span>{formatCurrency(preview.paidAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-blue-200 pt-2">
                  <span className="text-gray-800 font-medium">Remaining:</span>
                  <span className={`font-bold ${preview.remainingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {formatCurrency(Math.max(0, preview.remainingAmount))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea
              {...register('notes')}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Any additional notes..."
            />
            {errors.notes && (
              <p className="text-red-500 text-xs mt-1">{errors.notes.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg shadow-blue-200 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Sale' : 'Record Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}