import { useState } from 'react'
import { Package, Plus, Search } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'

export default function Inventory() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Inventory</h1>
          <p className="text-gray-500 mt-1">Manage equipment, crates, and supplies</p>
        </div>
        <button className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2.5 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 flex items-center shadow-lg shadow-orange-200">
          <Plus className="h-5 w-5 mr-2" />
          Add Item
        </button>
      </div>

      <EmptyState
        icon={Package}
        title="Inventory Management"
        description="Track your equipment, crates, feeders, and other supplies."
        action={
          <button className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-orange-200">
            Add First Item
          </button>
        }
      />
    </div>
  )
}