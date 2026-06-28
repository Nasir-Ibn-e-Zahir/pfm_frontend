import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { flockService } from '@/services/flockService'
import { formatDate, formatCurrency, formatNumber } from '@/lib/utils'
import { Plus, Edit2, Trash2, Users, Calendar, TrendingUp } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import FlockForm from './FlocksForm'
import toast from 'react-hot-toast'

export default function Flocks() {
  const [showForm, setShowForm] = useState(false)
  const [editFlock, setEditFlock] = useState(null)
  const queryClient = useQueryClient()

  const { data: flocks, isLoading } = useQuery({
    queryKey: ['flocks'],
    queryFn: flockService.getAll,
    select: (data) => data.data,
  })

  const deleteMutation = useMutation({
    mutationFn: flockService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flocks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Flock deleted!', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } })
    },
  })

  const handleDelete = (id) => {
    if (window.confirm('Delete this flock? This cannot be undone.')) {
      deleteMutation.mutate(id)
    }
  }

  if (isLoading) return <LoadingSpinner />

  const flockList = flocks || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Flocks</h1>
          <p className="text-gray-500 mt-1">Manage your bird batches</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-2.5 rounded-xl hover:from-teal-600 hover:to-teal-700 transition-all duration-200 flex items-center shadow-lg shadow-teal-200">
          <Plus className="h-5 w-5 mr-2" /> Add Flock
        </button>
      </div>

      {flockList.length === 0 ? (
        <EmptyState icon={Users} title="No flocks yet" description="Add your first bird batch." action={
          <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-2.5 rounded-xl shadow-lg">Add First Flock</button>
        } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flockList.map((flock) => (
            <div key={flock._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 card-hover">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{flock.flockName}</h3>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                    flock.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'
                  }`}>{flock.status}</span>
                </div>
                <div className="flex space-x-1">
                  <button onClick={() => { setEditFlock(flock); setShowForm(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(flock._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Breed</span><span>{flock.breed}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Initial Qty</span><span className="font-medium">{formatNumber(flock.quantity)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Current Birds</span><span className={`font-bold ${flock.currentBirds < flock.quantity * 0.9 ? 'text-red-600' : 'text-emerald-600'}`}>{formatNumber(flock.currentBirds)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Arrival</span><span>{formatDate(flock.arrivalDate)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Cost/Bird</span><span>{formatCurrency(flock.costPerBird)}</span></div>
                <div className="flex justify-between border-t pt-2 mt-2"><span className="text-gray-500">Total Cost</span><span className="font-semibold">{formatCurrency(flock.totalCost)}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && <FlockForm flock={editFlock} onClose={() => { setShowForm(false); setEditFlock(null); }} />}
    </div>
  )
}