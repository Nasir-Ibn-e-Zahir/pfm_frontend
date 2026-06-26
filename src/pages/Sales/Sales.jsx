import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSales } from '@/hooks/useSales'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Plus, Edit2, Trash2, Search, ShoppingCart } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import SaleForm from './SaleForm'

export default function Sales() {
  const [showForm, setShowForm] = useState(false)
  const [editSale, setEditSale] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const { sales, isLoading, deleteSale } = useSales()

  const filteredSales = (sales || []).filter(sale => {
    const search = searchTerm.toLowerCase()
    return (
      (sale.customerId?.name || '').toLowerCase().includes(search) ||
      (sale.customerId?.phone || '').includes(search) ||
      formatDate(sale.date).toLowerCase().includes(search)
    )
  })

  const handleEdit = (sale) => {
    setEditSale(sale)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sale? This will update customer balances.')) {
      try {
        await deleteSale.mutateAsync(id)
      } catch (error) {
        console.error('Delete failed:', error)
      }
    }
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditSale(null)
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Sales</h1>
          <p className="text-gray-500 mt-1">Track egg sales and customer transactions</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2.5 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center shadow-lg shadow-blue-200"
        >
          <Plus className="h-5 w-5 mr-2" />
          Record Sale
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by customer name, phone or date..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filteredSales.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No sales recorded"
          description="Record your first egg sale."
          action={
            <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-blue-200">
              Record First Sale
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Stacks</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Price/Stack</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Total Eggs</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Paid</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Balance</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSales.map((sale) => {
                  const totalEggs = (sale.stacksSold || 0) * 360 + (sale.looseEggsSold || 0)
                  return (
                    <tr key={sale._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{formatDate(sale.date)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link to={`/customers`} className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                          {sale.customerId?.name || 'Unknown'}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{sale.stacksSold || 0}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(sale.pricePerStack || 0)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{totalEggs}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">{formatCurrency(sale.totalAmount)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-600 font-medium">{formatCurrency(sale.paidAmount)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${sale.remainingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {formatCurrency(sale.remainingAmount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                          sale.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                          sale.paymentStatus === 'partial' ? 'bg-amber-100 text-amber-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {sale.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button onClick={() => handleEdit(sale)} className="text-blue-600 hover:text-blue-800 mr-3 transition-colors" title="Edit sale">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(sale._id)} className="text-red-600 hover:text-red-800 transition-colors" title="Delete sale">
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

      {showForm && <SaleForm sale={editSale} onClose={handleCloseForm} />}
    </div>
  )
}