import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineService } from '@/services/medicineService'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Plus, Edit2, Trash2, Search, Pill, AlertTriangle, CheckCircle2 } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import MedicineForm from './MedicineForm'
import toast from 'react-hot-toast'

export default function Medicines() {
  const [showForm, setShowForm] = useState(false)
  const [editMedicine, setEditMedicine] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const queryClient = useQueryClient()

  const { data: medicines, isLoading } = useQuery({
    queryKey: ['medicines'],
    queryFn: medicineService.getAll,
    select: (data) => data.data,
  })

  const deleteMutation = useMutation({
    mutationFn: medicineService.delete,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['medicines'] }); toast.success('Medicine deleted!', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }) },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed', { style: { borderRadius: '10px', background: '#1c1917', color: '#fff' } }),
  })

  const medicineList = medicines || []
  const filtered = medicineList.filter(m => m.name?.toLowerCase().includes(searchTerm.toLowerCase()))

  if (isLoading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-gray-900 font-display">Medicines</h1><p className="text-gray-500 mt-1">Manage medicines and vaccines</p></div>
        <button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white px-4 py-2.5 rounded-xl hover:from-cyan-600 hover:to-cyan-700 transition-all duration-200 flex items-center shadow-lg shadow-cyan-200"><Plus className="h-5 w-5 mr-2" /> Add Medicine</button>
      </div>

      <div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" /><input type="text" placeholder="Search medicines..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500" /></div>

      {filtered.length === 0 ? (
        <EmptyState icon={Pill} title="No medicines" description="Add your first medicine." action={<button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white px-6 py-2.5 rounded-xl shadow-lg">Add First Medicine</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((med) => (
            <div key={med._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 card-hover">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{med.name}</h3>
                  <span className="text-xs text-gray-500 capitalize">{med.type?.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex space-x-1">
                  <button onClick={() => { setEditMedicine(med); setShowForm(true); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => { if(window.confirm('Delete this medicine?')) deleteMutation.mutate(med._id) }} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Stock</span><span className={`font-semibold ${med.status === 'out_of_stock' ? 'text-red-600' : med.status === 'low_stock' ? 'text-amber-600' : 'text-emerald-600'}`}>{med.currentStock} {med.unit}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Cost/Unit</span><span>{formatCurrency(med.costPerUnit)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Total Value</span><span className="font-medium">{formatCurrency(med.totalCost)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Expiry</span><span className={new Date(med.expiryDate) < new Date() ? 'text-red-600 font-medium' : ''}>{formatDate(med.expiryDate)}</span></div>
              </div>
              <div className="mt-3 pt-3 border-t">
                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                  med.status === 'available' ? 'bg-emerald-100 text-emerald-800' : med.status === 'low_stock' ? 'bg-amber-100 text-amber-800' : med.status === 'expired' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                }`}>{med.status?.replace(/_/g, ' ')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && <MedicineForm medicine={editMedicine} onClose={() => { setShowForm(false); setEditMedicine(null); }} />}
    </div>
  )
}