import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { inventoryService } from '@/services/inventoryService'
import { X, Package } from 'lucide-react'
import toast from 'react-hot-toast'

const inventorySchema = z.object({
  itemName: z.string().min(2, 'Item name must be at least 2 characters').max(100, 'Name too long'),
  category: z.enum(['crate', 'feeder', 'drinker', 'nest_box', 'lighting', 'heater', 'cooler', 'ventilation', 'cleaning', 'egg_tray', 'packaging', 'equipment', 'spare_parts', 'safety_gear', 'other']),
  description: z.string().max(300, 'Description too long').optional(),
  quantity: z.coerce.number().min(0, 'Quantity must be 0 or more'),
  unit: z.enum(['piece', 'set', 'packet', 'box', 'roll', 'litre', 'kg', 'meter', 'unit']).default('piece'),
  unitCost: z.coerce.number().min(0, 'Cost must be 0 or more'),
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  supplierName: z.string().max(100, 'Name too long').optional(),
  supplierContact: z.string().max(20, 'Contact too long').optional(),
  currentStock: z.coerce.number().min(0, 'Stock must be 0 or more').default(0),
  minimumStockLevel: z.coerce.number().min(0).default(0),
  location: z.string().max(100).optional(),
  condition: z.enum(['new', 'good', 'fair', 'poor', 'damaged']).default('new'),
  notes: z.string().max(300, 'Notes too long').optional(),
})

export default function InventoryForm({ item, onClose }) {
  const isEditing = !!item
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: inventoryService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      toast.success('Item added successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add item', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => inventoryService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      toast.success('Item updated successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
      onClose()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update item', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      itemName: '',
      category: 'equipment',
      description: '',
      quantity: 0,
      unit: 'piece',
      unitCost: 0,
      purchaseDate: new Date().toISOString().split('T')[0],
      supplierName: '',
      supplierContact: '',
      currentStock: 0,
      minimumStockLevel: 0,
      location: '',
      condition: 'new',
      notes: '',
    },
  })

  useEffect(() => {
    if (item) {
      reset({
        itemName: item.itemName || '',
        category: item.category || 'equipment',
        description: item.description || '',
        quantity: item.quantity || 0,
        unit: item.unit || 'piece',
        unitCost: item.unitCost || 0,
        purchaseDate: item.purchaseDate ? new Date(item.purchaseDate).toISOString().split('T')[0] : '',
        supplierName: item.supplier?.name || '',
        supplierContact: item.supplier?.contact || '',
        currentStock: item.currentStock || 0,
        minimumStockLevel: item.minimumStockLevel || 0,
        location: item.location || '',
        condition: item.condition || 'new',
        notes: item.notes || '',
      })
    }
  }, [item, reset])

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
      updateMutation.mutate({ id: item._id, data: payload })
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
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center">
              <Package className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? 'Edit Item' : 'Add Inventory Item'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Item Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Item Name <span className="text-red-500">*</span>
            </label>
            <input type="text" {...register('itemName')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="e.g., Empty Egg Crates" />
            {errors.itemName && <p className="text-red-500 text-xs mt-1">{errors.itemName.message}</p>}
          </div>

          {/* Category & Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category <span className="text-red-500">*</span></label>
              <select {...register('category')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500">
                <option value="crate">Crate</option>
                <option value="feeder">Feeder</option>
                <option value="drinker">Drinker</option>
                <option value="nest_box">Nest Box</option>
                <option value="lighting">Lighting</option>
                <option value="heater">Heater</option>
                <option value="cooler">Cooler</option>
                <option value="ventilation">Ventilation</option>
                <option value="cleaning">Cleaning</option>
                <option value="egg_tray">Egg Tray</option>
                <option value="packaging">Packaging</option>
                <option value="equipment">Equipment</option>
                <option value="spare_parts">Spare Parts</option>
                <option value="safety_gear">Safety Gear</option>
                <option value="other">Other</option>
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit</label>
              <select {...register('unit')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500">
                <option value="piece">Piece</option>
                <option value="set">Set</option>
                <option value="packet">Packet</option>
                <option value="box">Box</option>
                <option value="roll">Roll</option>
                <option value="litre">Litre</option>
                <option value="kg">Kg</option>
                <option value="meter">Meter</option>
                <option value="unit">Unit</option>
              </select>
            </div>
          </div>

          {/* Quantity & Unit Cost */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity <span className="text-red-500">*</span></label>
              <input type="number" {...register('quantity')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="0" />
              {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit Cost (Rs) <span className="text-red-500">*</span></label>
              <input type="number" step="0.01" {...register('unitCost')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="0" />
              {errors.unitCost && <p className="text-red-500 text-xs mt-1">{errors.unitCost.message}</p>}
            </div>
          </div>

          {/* Current Stock & Min Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Stock</label>
              <input type="number" {...register('currentStock')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Min Stock Level</label>
              <input type="number" {...register('minimumStockLevel')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="0" />
            </div>
          </div>

          {/* Purchase Date & Condition */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Purchase Date <span className="text-red-500">*</span></label>
              <input type="date" {...register('purchaseDate')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" />
              {errors.purchaseDate && <p className="text-red-500 text-xs mt-1">{errors.purchaseDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition</label>
              <select {...register('condition')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500">
                <option value="new">New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
                <option value="damaged">Damaged</option>
              </select>
            </div>
          </div>

          {/* Supplier Info */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Supplier Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Supplier Name</label>
                <input type="text" {...register('supplierName')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Supplier name" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Contact</label>
                <input type="text" {...register('supplierContact')} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Phone/Email" />
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Storage Location</label>
            <input type="text" {...register('location')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="e.g., Shed A, Storage Room" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea {...register('description')} rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none" placeholder="Item description..." />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none" placeholder="Additional notes..." />
            {errors.notes && <p className="text-red-500 text-xs mt-1">{errors.notes.message}</p>}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-medium shadow-lg shadow-orange-200 disabled:opacity-50">
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}