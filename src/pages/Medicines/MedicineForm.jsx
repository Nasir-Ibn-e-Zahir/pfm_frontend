import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineService } from '@/services/medicineService'
import { X, Pill } from 'lucide-react'
import toast from 'react-hot-toast'

const medicineSchema = z.object({
  name: z.string().min(2, 'Name required').max(100),
  type: z.enum(['vaccine', 'antibiotic', 'vitamin', 'supplement', 'dewormer', 'disinfectant', 'probiotic', 'hormone', 'other']),
  description: z.string().max(300).optional(),
  manufacturer: z.string().optional(),
  batchNumber: z.string().min(1, 'Batch number required'),
  quantity: z.coerce.number().min(1, 'Quantity required'),
  unit: z.enum(['ml', 'litre', 'gm', 'kg', 'tablet', 'capsule', 'bottle', 'vial', 'packet', 'dose', 'sachet']),
  costPerUnit: z.coerce.number().min(0, 'Cost required'),
  purchaseDate: z.string().min(1, 'Purchase date required'),
  expiryDate: z.string().min(1, 'Expiry date required'),
  supplierName: z.string().optional(),
  supplierContact: z.string().optional(),
  minimumStockLevel: z.coerce.number().min(0).default(0),
  notes: z.string().max(300).optional(),
})

export default function MedicineForm({ medicine, onClose }) {
  const isEditing = !!medicine
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: medicineService.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['medicines'] }); toast.success('Medicine added!', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }); onClose(); },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => medicineService.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['medicines'] }); toast.success('Medicine updated!', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }); onClose(); },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }),
  })

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(medicineSchema),
    defaultValues: { name: '', type: 'vaccine', description: '', manufacturer: '', batchNumber: '', quantity: 0, unit: 'bottle', costPerUnit: 0, purchaseDate: '', expiryDate: '', supplierName: '', supplierContact: '', minimumStockLevel: 0, notes: '' },
  })

  useEffect(() => {
    if (medicine) {
      reset({
        name: medicine.name || '', type: medicine.type || 'vaccine', description: medicine.description || '',
        manufacturer: medicine.manufacturer || '', batchNumber: medicine.batchNumber || '',
        quantity: medicine.quantity || 0, unit: medicine.unit || 'bottle', costPerUnit: medicine.costPerUnit || 0,
        purchaseDate: medicine.purchaseDate ? new Date(medicine.purchaseDate).toISOString().split('T')[0] : '',
        expiryDate: medicine.expiryDate ? new Date(medicine.expiryDate).toISOString().split('T')[0] : '',
        supplierName: medicine.supplier?.name || '', supplierContact: medicine.supplier?.contact || '',
        minimumStockLevel: medicine.minimumStockLevel || 0, notes: medicine.notes || '',
      })
    }
  }, [medicine, reset])

  const onSubmit = (data) => {
    const payload = { ...data, supplier: { name: data.supplierName || '', contact: data.supplierContact || '' } }
    delete payload.supplierName; delete payload.supplierContact
    if (isEditing) { updateMutation.mutate({ id: medicine._id, data: payload }) }
    else { createMutation.mutate(payload) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center space-x-3"><div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center"><Pill className="h-5 w-5 text-white" /></div><h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Medicine' : 'Add Medicine'}</h2></div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input type="text" {...register('name')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select {...register('type')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500">
                <option value="vaccine">Vaccine</option><option value="antibiotic">Antibiotic</option><option value="vitamin">Vitamin</option><option value="supplement">Supplement</option><option value="dewormer">Dewormer</option><option value="disinfectant">Disinfectant</option><option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
              <input type="number" {...register('quantity')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
              <select {...register('unit')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500">
                <option value="bottle">Bottle</option><option value="vial">Vial</option><option value="ml">ml</option><option value="litre">Litre</option><option value="gm">gm</option><option value="kg">kg</option><option value="tablet">Tablet</option><option value="dose">Dose</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cost/Unit (Rs) *</label>
              <input type="number" step="0.01" {...register('costPerUnit')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              {errors.costPerUnit && <p className="text-red-500 text-xs mt-1">{errors.costPerUnit.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Batch # *</label>
              <input type="text" {...register('batchNumber')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              {errors.batchNumber && <p className="text-red-500 text-xs mt-1">{errors.batchNumber.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Manufacturer</label>
              <input type="text" {...register('manufacturer')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Date *</label>
              <input type="date" {...register('purchaseDate')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              {errors.purchaseDate && <p className="text-red-500 text-xs mt-1">{errors.purchaseDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
              <input type="date" {...register('expiryDate')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
              {errors.expiryDate && <p className="text-red-500 text-xs mt-1">{errors.expiryDate.message}</p>}
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl hover:from-cyan-600 hover:to-cyan-700 font-medium shadow-lg shadow-cyan-200 disabled:opacity-50">
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}