import { useState } from 'react'
import { DollarSign, Plus, Search } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'

export default function Expenses() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Expenses</h1>
          <p className="text-gray-500 mt-1">Track all farm expenses</p>
        </div>
        <button className="bg-gradient-to-r from-rose-500 to-rose-600 text-white px-4 py-2.5 rounded-xl hover:from-rose-600 hover:to-rose-700 transition-all duration-200 flex items-center shadow-lg shadow-rose-200">
          <Plus className="h-5 w-5 mr-2" />
          Add Expense
        </button>
      </div>

      <EmptyState
        icon={DollarSign}
        title="Expense Tracking"
        description="Record and categorize all your farm expenses."
        action={
          <button className="bg-gradient-to-r from-rose-500 to-rose-600 text-white px-6 py-2.5 rounded-xl shadow-lg shadow-rose-200">
            Add First Expense
          </button>
        }
      />
    </div>
  )
}