import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { expenseService } from '@/services/expenseService'
import { X, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'

const expenseSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  category: z.enum(['feed', 'medicine', 'vaccination', 'labor', 'electricity', 'water', 'gas', 'transport', 'maintenance', 'repair', 'packaging', 'marketing', 'insurance', 'tax', 'rent', 'equipment', 'chicks', 'bedding', 'cleaning', 'miscellaneous', 'other']),
  description: z.string().min(3, 'Description must be at least 3 characters').max(300, 'Description too long'),
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0'),
  quantity: z.coerce.number().min(0).optional(),
  unit: z.string().optional(),
  unitPrice: z.coerce.number().min(0).optional(),
  paymentMethod: z.enum(['cash', 'bank_transfer', 'credit_card', 'cheque', 'upi', 'other']).default('cash'),
  supplierName: z.string().max(100).optional(),
  supplierContact: z.string().max(20).optional(),
  receiptNumber: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringFrequency: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).optional(),
  taxDeductible: z.boolean().default(false),
  notes: z.string().max(500, 'Notes too long').optional(),
})

export default function ExpenseForm({ expense, onClose }) {
  const isEditing = !!expense
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: expenseService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Expense recorded successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to record expense', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => expenseService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Expense updated successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update expense', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      category: 'feed',
      description: '',
      amount: 0,
      quantity: 0,
      unit: '',
      unitPrice: 0,
      paymentMethod: 'cash',
      supplierName: '',
      supplierContact: '',
      receiptNumber: '',
      isRecurring: false,
      recurringFrequency: 'monthly',
      taxDeductible: false,
      notes: '',
    }, 
  })

  const isRecurring = watch('isRecurring')

  useEffect(() => {
    if (expense) {
      reset({
        date: expense.date ? new Date(expense.date).toISOString().split('T')[0] : '',
        category: expense.category || 'feed',
        description: expense.description || '',
        amount: expense.amount || 0,
        quantity: expense.quantity || 0,
        unit: expense.unit || '',
        unitPrice: expense.unitPrice || 0,
        paymentMethod: expense.paymentMethod || 'cash',
        supplierName: expense.supplier?.name || '',
        supplierContact: expense.supplier?.contact || '',
        receiptNumber: expense.receiptNumber || '',
        isRecurring: expense.isRecurring || false,
        recurringFrequency: expense.recurringFrequency || 'monthly',
        taxDeductible: expense.taxDeductible || false,
        notes: expense.notes || '',
      })
    }
  }, [expense, reset])

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      supplier: {
        name: data.supplierName || '',
        contact: data.supplierContact || '',
      },
    }
    delete payload.supplierName
    delete payload.supplierContact

    if (isEditing) {
      updateMutation.mutate({ id: expense._id, data: payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-rose-600 rounded-xl flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? 'Edit Expense' : 'Add Expense'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date <span className="text-red-500">*</span></label>
            <input type="date" {...register('date')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" />
            {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category <span className="text-red-500">*</span></label>
            <select {...register('category')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
              <option value="feed">Feed</option>
              <option value="medicine">Medicine</option>
              <option value="vaccination">Vaccination</option>
              <option value="labor">Labor</option>
              <option value="electricity">Electricity</option>
              <option value="water">Water</option>
              <option value="gas">Gas</option>
              <option value="transport">Transport</option>
              <option value="maintenance">Maintenance</option>
              <option value="repair">Repair</option>
              <option value="packaging">Packaging</option>
              <option value="marketing">Marketing</option>
              <option value="insurance">Insurance</option>
              <option value="tax">Tax</option>
              <option value="rent">Rent</option>
              <option value="equipment">Equipment</option>
              <option value="chicks">Chicks</option>
              <option value="bedding">Bedding</option>
              <option value="cleaning">Cleaning</option>
              <option value="miscellaneous">Miscellaneous</option>
              <option value="other">Other</option>
            </select>
            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description <span className="text-red-500">*</span></label>
            <input type="text" {...register('description')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="What was this expense for?" />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (Rs) <span className="text-red-500">*</span></label>
            <input type="number" step="0.01" {...register('amount')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="0.00" />
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
          </div>

          {/* Quantity & Unit Price */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Qty</label>
              <input type="number" {...register('quantity')} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit</label>
              <input type="text" {...register('unit')} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="kg/bags" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit Price</label>
              <input type="number" step="0.01" {...register('unitPrice')} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="0" />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method</label>
            <select {...register('paymentMethod')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="credit_card">Credit Card</option>
              <option value="cheque">Cheque</option>
              <option value="upi">UPI</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Supplier Info */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Supplier Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Supplier Name</label>
                <input type="text" {...register('supplierName')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="Supplier name" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Contact</label>
                <input type="text" {...register('supplierContact')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="Phone/Email" />
              </div>
            </div>
          </div>

          {/* Receipt Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Receipt Number</label>
            <input type="text" {...register('receiptNumber')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="Receipt/Invoice number" />
          </div>

          {/* Recurring & Tax */}
          <div className="space-y-3">
            <label className="flex items-center space-x-3">
              <input type="checkbox" {...register('isRecurring')} className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500" />
              <span className="text-sm text-gray-700">This is a recurring expense</span>
            </label>
            
            {isRecurring && (
              <select {...register('recurringFrequency')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            )}

            <label className="flex items-center space-x-3">
              <input type="checkbox" {...register('taxDeductible')} className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500" />
              <span className="text-sm text-gray-700">Tax deductible</span>
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none" placeholder="Additional notes..." />
            {errors.notes && <p className="text-red-500 text-xs mt-1">{errors.notes.message}</p>}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-xl hover:from-rose-600 hover:to-rose-700 transition-all duration-200 font-medium shadow-lg shadow-rose-200 disabled:opacity-50">
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Expense' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}