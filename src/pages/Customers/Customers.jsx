import { useState } from 'react'
import { useCustomers, useDeleteCustomer } from '@/hooks/useCustomers'
import {  formatCurrency } from '@/lib/utils'
import { Plus, Edit2, Trash2, Search, Phone, Mail, MapPin, Users} from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import CustomerForm from './CustomerForm'

export default function Customers() {
  const [showForm, setShowForm] = useState(false)
  const [editCustomer, setEditCustomer] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const { data: customers, isLoading } = useCustomers()
  const deleteCustomer = useDeleteCustomer()

  const filteredCustomers = (customers || []).filter(c => {
    const search = searchTerm.toLowerCase()
    return (
      c.name.toLowerCase().includes(search) ||
      c.phone.includes(search) ||
      (c.email || '').toLowerCase().includes(search)
    )
  })

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      deleteCustomer.mutate(id)
    }
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Customers</h1>
          <p className="text-gray-500 mt-1">Manage your customer relationships</p>
        </div>
        
        <button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-violet-500 to-violet-600 text-white px-4 py-2.5 rounded-xl hover:from-violet-600 hover:to-violet-700 transition-all duration-200 flex items-center shadow-lg shadow-violet-200"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Customer
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search customers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
      </div>

      {filteredCustomers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Add your first customer to start tracking sales."
          action={
            <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-violet-500 to-violet-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-violet-200">
              Add First Customer
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <div key={customer._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 card-hover">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-400 to-violet-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      customer.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {customer.status}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => { setEditCustomer(customer); setShowForm(true); }} className="text-blue-600 hover:text-blue-800">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(customer._id)} className="text-red-600 hover:text-red-800">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-600">
                  <Phone className="h-4 w-4 mr-2" />
                  {customer.phone}
                </div>
                {customer.email && (
                  <div className="flex items-center text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    {customer.email}
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span className="truncate">{customer.address}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Balance</span>
                  <span className={`font-semibold ${customer.currentBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {formatCurrency(customer.currentBalance)}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">Total Purchases</span>
                  <span className="font-medium">{formatCurrency(customer.totalPurchases)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <CustomerForm
          customer={editCustomer}
          onClose={() => { setShowForm(false); setEditCustomer(null); }}
        />
      )}
    </div>
  )
}