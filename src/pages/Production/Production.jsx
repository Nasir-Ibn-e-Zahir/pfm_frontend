import { useState } from 'react'
import { useProductions, useCreateProduction, useUpdateProduction, useDeleteProduction } from '@/hooks/useProductions'
import { formatDate, formatNumber, eggsToProduction } from '@/lib/utils'
import { Plus, Edit2, Trash2, Egg, Search, Filter, Download } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import ProductionForm from './ProductionForm'
import toast from 'react-hot-toast'

export default function Production() {
  const [showForm, setShowForm] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const { data: result, isLoading } = useProductions()
  const deleteProduction = useDeleteProduction()

  const productions = result?.productions || []

  const filteredProductions = productions.filter(p => {
    const search = searchTerm.toLowerCase()
    const prodFormat = eggsToProduction(p.totalEggs).formatted
    return (
      formatDate(p.date).toLowerCase().includes(search) ||
      prodFormat.includes(search) ||
      String(p.totalEggs).includes(search)
    )
  })

  const handleEdit = (production) => {
    setEditRecord(production)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this production record?')) {
      deleteProduction.mutate(id)
    }
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditRecord(null)
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Production</h1>
          <p className="text-gray-500 mt-1">Daily egg production records</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-2.5 rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 flex items-center shadow-lg shadow-emerald-200"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Production
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by date, production format or total eggs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
        <button className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
          <Filter className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Table */}
      {filteredProductions.length === 0 ? (
        <EmptyState
          title="No production records"
          description="Start tracking your daily egg production."
          action={
            <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-200">
              Add First Record
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Production</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Eggs</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Feed</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">FCR</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rate</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Died</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProductions.map((prod) => {
                  const prodFormat = eggsToProduction(prod.totalEggs)
                  const change = prod.productionChangePercent
                  return (
                    <tr key={prod._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{formatDate(prod.date)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                          {prodFormat.formatted}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Egg className="h-4 w-4 text-amber-500 mr-2" />
                          <span className="text-sm font-medium text-gray-900">{formatNumber(prod.totalEggs)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600">{prod.feedQuantity} {prod.feedUnit}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{prod.fcrPerHen}g</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className={`text-sm font-medium ${change > 0 ? 'text-emerald-600' : change < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            {prod.productionRate}%
                          </span>
                          {change !== 0 && (
                            <span className={`ml-2 text-xs ${change > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                              {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${prod.diedHens > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                          {prod.diedHens || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button onClick={() => handleEdit(prod)} className="text-blue-600 hover:text-blue-800 mr-3 transition-colors">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(prod._id)} className="text-red-600 hover:text-red-800 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <ProductionForm
          production={editRecord}
          onClose={handleCloseForm}
        />
      )}
    </div>
  )
}