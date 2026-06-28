import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { inventoryService } from '@/services/inventoryService'
import { formatDate, formatCurrency,  } from '@/lib/utils'
import { Plus, Edit2, Trash2, Search, Package,  AlertTriangle, CheckCircle2, XCircle, Calculator, TrendingUp } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import InventoryForm from './InventoryForm'
import toast from 'react-hot-toast'

export default function Inventory() {
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCategoryCalc, setShowCategoryCalc] = useState(false)
  
  const queryClient = useQueryClient()

  const { data: items, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryService.getAll,
    select: (data) => data.data || data,
  })

  const deleteMutation = useMutation({
    mutationFn: inventoryService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Item deleted successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete item', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const inventoryList = items || []
  const categories = [...new Set(inventoryList.map(item => item.category))]

  const filteredItems = inventoryList.filter(item => {
    const matchesSearch = (
      (item.itemName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.supplier?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  // Category Price Calculation
  const categoryCalculations = useMemo(() => {
    const calcs = {}
    categories.forEach(cat => {
      const catItems = filteredItems.filter(item => item.category === cat)
      const totalValue = catItems.reduce((sum, item) => sum + (item.totalCost || 0), 0)
      const totalItems = catItems.length
      const totalStock = catItems.reduce((sum, item) => sum + (item.currentStock || 0), 0)
      const avgCostPerItem = totalItems > 0 ? totalValue / totalItems : 0
      const lowStockCount = catItems.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock').length
      
      calcs[cat] = {
        name: cat.replace(/_/g, ' '),
        itemCount: totalItems,
        totalValue,
        totalStock,
        avgCostPerItem,
        lowStockCount
      }
    })
    return calcs
  }, [filteredItems, categories])

  const totalInventoryValue = filteredItems.reduce((sum, item) => sum + (item.totalCost || 0), 0)
  const totalItems = filteredItems.length
  const availableItems = filteredItems.filter(i => i.status === 'available').length
  const lowStockItems = filteredItems.filter(i => i.status === 'low_stock').length
  const outOfStockItems = filteredItems.filter(i => i.status === 'out_of_stock').length

  const handleEdit = (item) => {
    setEditItem(item)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditItem(null)
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Inventory</h1>
          <p className="text-gray-500 mt-1">Manage equipment, crates, and supplies</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCategoryCalc(!showCategoryCalc)}
            className={`btn-secondary flex items-center ${showCategoryCalc ? 'bg-orange-100 text-orange-700 border-orange-300' : ''}`}
          >
            <Calculator className="h-4 w-4 mr-2" />
            {showCategoryCalc ? 'Hide Calculations' : 'Category Prices'}
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2.5 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 flex items-center shadow-lg shadow-orange-200"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Item
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <Package className="h-5 w-5 text-orange-500" />
            <span className="text-sm text-gray-500">Total Items</span>
          </div>
          <p className="text-2xl font-bold mt-2">{totalItems}</p>
          <p className="text-xs text-gray-400 mt-1">Value: {formatCurrency(totalInventoryValue)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <span className="text-sm text-gray-500">Available</span>
          </div>
          <p className="text-2xl font-bold mt-2">{availableItems}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <span className="text-sm text-gray-500">Low Stock</span>
          </div>
          <p className="text-2xl font-bold mt-2">{lowStockItems}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <XCircle className="h-5 w-5 text-red-500" />
            <span className="text-sm text-gray-500">Out of Stock</span>
          </div>
          <p className="text-2xl font-bold mt-2">{outOfStockItems}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-gray-500">Categories</span>
          </div>
          <p className="text-2xl font-bold mt-2">{categories.length}</p>
        </div>
      </div>

      {/* Category Price Calculation Section */}
      {showCategoryCalc && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Category-wise Price Calculation</h3>
            <span className="text-sm text-gray-500">Total: {formatCurrency(totalInventoryValue)}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Category</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Items</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Total Stock</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Avg Cost/Item</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total Value</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Low Stock</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">% of Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(categoryCalculations).map(([cat, calc]) => (
                  <tr key={cat} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 capitalize">{calc.name}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-600">{calc.itemCount}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-600">{calc.totalStock}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-600">{formatCurrency(calc.avgCostPerItem)}</td>
                    <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">{formatCurrency(calc.totalValue)}</td>
                    <td className="px-4 py-3 text-center">
                      {calc.lowStockCount > 0 ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          {calc.lowStockCount}
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-600">0</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-orange-500 h-2 rounded-full"
                            style={{ width: `${totalInventoryValue > 0 ? (calc.totalValue / totalInventoryValue) * 100 : 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 w-12 text-right">
                          {totalInventoryValue > 0 ? ((calc.totalValue / totalInventoryValue) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-semibold">
                  <td className="px-4 py-3 text-sm text-gray-900">TOTAL</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-900">{totalItems}</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-900">-</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-900">
                    {totalItems > 0 ? formatCurrency(totalInventoryValue / totalItems) : '₹0'}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-gray-900">{formatCurrency(totalInventoryValue)}</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-900">{lowStockItems + outOfStockItems}</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-900">100%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm">
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat.replace(/_/g, ' ').toUpperCase()}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm">
          <option value="all">All Status</option>
          <option value="available">Available</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
          <option value="damaged">Damaged</option>
        </select>
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No inventory items"
          description="Track your equipment, crates, feeders, and other supplies."
          action={
            <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-orange-200">
              Add First Item
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 card-hover">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    item.category === 'crate' ? 'bg-amber-100' :
                    item.category === 'feeder' ? 'bg-blue-100' :
                    item.category === 'equipment' ? 'bg-violet-100' :
                    'bg-orange-100'
                  }`}>
                    <Package className={`h-6 w-6 ${
                      item.category === 'crate' ? 'text-amber-600' :
                      item.category === 'feeder' ? 'text-blue-600' :
                      item.category === 'equipment' ? 'text-violet-600' :
                      'text-orange-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.itemName}</h3>
                    <span className="text-xs text-gray-500 capitalize">{item.category?.replace(/_/g, ' ')}</span>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button onClick={() => handleEdit(item)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(item._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Stock</span>
                  <span className={`text-sm font-semibold ${
                    item.status === 'out_of_stock' ? 'text-red-600' :
                    item.status === 'low_stock' ? 'text-amber-600' :
                    'text-emerald-600'
                  }`}>
                    {item.currentStock} {item.unit}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Unit Cost</span>
                  <span className="text-sm font-medium">{formatCurrency(item.unitCost)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Value</span>
                  <span className="text-sm font-medium">{formatCurrency(item.totalCost)}</span>
                </div>
                {item.supplier?.name && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Supplier</span>
                    <span className="text-sm">{item.supplier.name}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Purchased</span>
                  <span className="text-sm">{formatDate(item.purchaseDate)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                    item.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                    item.status === 'low_stock' ? 'bg-amber-100 text-amber-800' :
                    item.status === 'out_of_stock' ? 'bg-red-100 text-red-800' :
                    item.status === 'damaged' ? 'bg-gray-100 text-gray-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {item.status?.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-xs ${item.condition === 'new' ? 'text-emerald-600' : item.condition === 'good' ? 'text-blue-600' : 'text-gray-500'}`}>
                    {item.condition}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && <InventoryForm item={editItem} onClose={handleCloseForm} />}
    </div>
  )
}