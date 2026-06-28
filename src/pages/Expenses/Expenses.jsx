import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { expenseService } from '@/services/expenseService'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Plus, Edit2, Trash2, Search, DollarSign,  Download, TrendingUp, TrendingDown, Receipt } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import ExpenseForm from './ExpenseForm'
import toast from 'react-hot-toast'

export default function Expenses() {
  const [showForm, setShowForm] = useState(false)
  const [editExpense, setEditExpense] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  
  const queryClient = useQueryClient()

  const { data: expenses, isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: expenseService.getAll,
    select: (data) => data.data || data,
  })

  const deleteMutation = useMutation({
    mutationFn: expenseService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Expense deleted successfully!', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete expense', {
        style: { borderRadius: '10px', background: '#1c1917', color: '#fff' },
      })
    },
  })

  const categories = [...new Set((expenses || []).map(e => e.category))]

  const filteredExpenses = (expenses || []).filter(expense => {
    const matchesSearch = (
      (expense.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (expense.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (expense.supplier?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
    const matchesCategory = categoryFilter === 'all' || expense.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0)
  
  const categoryTotals = {}
  filteredExpenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + (e.amount || 0)
  })

  const handleEdit = (expense) => {
    setEditExpense(expense)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditExpense(null)
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Expenses</h1>
          <p className="text-gray-500 mt-1">Track all farm expenses</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="btn-secondary flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-rose-500 to-rose-600 text-white px-4 py-2.5 rounded-xl hover:from-rose-600 hover:to-rose-700 transition-all duration-200 flex items-center shadow-lg shadow-rose-200"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-rose-500" />
            <span className="text-sm text-gray-500">Total Expenses</span>
          </div>
          <p className="text-2xl font-bold mt-2">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <Receipt className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-gray-500">Total Entries</span>
          </div>
          <p className="text-2xl font-bold mt-2">{filteredExpenses.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-amber-500" />
            <span className="text-sm text-gray-500">Avg per Entry</span>
          </div>
          <p className="text-2xl font-bold mt-2">
            {filteredExpenses.length > 0 ? formatCurrency(totalExpenses / filteredExpenses.length) : '₹0'}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <TrendingDown className="h-5 w-5 text-emerald-500" />
            <span className="text-sm text-gray-500">Categories</span>
          </div>
          <p className="text-2xl font-bold mt-2">{Object.keys(categoryTotals).length}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat.replace(/_/g, ' ').toUpperCase()}</option>
          ))}
        </select>
      </div>

      {/* Category Breakdown */}
      {Object.keys(categoryTotals).length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Object.entries(categoryTotals).map(([category, total]) => (
            <div key={category} className="bg-white rounded-xl p-3 border border-gray-100 text-center">
              <p className="text-xs text-gray-500 capitalize mb-1">{category.replace(/_/g, ' ')}</p>
              <p className="text-sm font-bold text-gray-900">{formatCurrency(total)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Expenses Table */}
      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="No expenses recorded"
          description="Start tracking your farm expenses."
          action={
            <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-rose-500 to-rose-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-rose-200">
              Add First Expense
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Supplier</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Payment</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredExpenses.map((expense) => (
                  <tr key={expense._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{formatDate(expense.date)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 capitalize">
                        {expense.category?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{expense.description}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {expense.supplier?.name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        expense.paymentMethod === 'cash' ? 'bg-emerald-100 text-emerald-700' :
                        expense.paymentMethod === 'bank_transfer' ? 'bg-blue-100 text-blue-700' :
                        expense.paymentMethod === 'upi' ? 'bg-violet-100 text-violet-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {expense.paymentMethod?.replace(/_/g, ' ') || 'cash'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button onClick={() => handleEdit(expense)} className="text-blue-600 hover:text-blue-800 mr-3 transition-colors">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(expense._id)} className="text-red-600 hover:text-red-800 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <ExpenseForm
          expense={editExpense}
          onClose={handleCloseForm}
        />
      )}
    </div>
  )
}