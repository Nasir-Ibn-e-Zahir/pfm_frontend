import { useState } from 'react';
import { useProductions } from '../hooks/useProductions';
import { formatDate, eggsToProduction, formatNumber } from '../lib/utils';
import { Plus, Edit2, Trash2, Egg } from 'lucide-react';
import ProductionForm from '../components/forms/ProductionForm';

export default function Production() {
  const [showForm, setShowForm] = useState(false);
  const [editProduction, setEditProduction] = useState(null);
  const { productions, isLoading, deleteProduction } = useProductions();

  const handleEdit = (production) => {
    setEditProduction(production);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this production record?')) {
      deleteProduction.mutate(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditProduction(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Production</h1>
          <p className="text-gray-500 mt-1">Daily egg production records</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Production
        </button>
      </div>

      {/* Production Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Date</th>
                <th className="table-header">Stacks.Crates.Eggs</th>
                <th className="table-header">Total Eggs</th>
                <th className="table-header">Feed</th>
                <th className="table-header">Died Hens</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {productions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="table-cell text-center text-gray-500">
                    No production records yet
                  </td>
                </tr>
              ) : (
                productions.map((prod) => (
                  <tr key={prod._id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">
                      {formatDate(prod.date)}
                    </td>
                    <td className="table-cell">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {eggsToProduction(prod.eggs)}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center">
                        <Egg className="h-4 w-4 text-yellow-500 mr-2" />
                        {formatNumber(prod.eggs)}
                      </div>
                    </td>
                    <td className="table-cell">
                      {prod.feedQuantity} {prod.feedUnit}
                    </td>
                    <td className="table-cell">
                      <span className={prod.diedHens > 0 ? 'text-red-600 font-medium' : ''}>
                        {prod.diedHens}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <button
                        onClick={() => handleEdit(prod)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Production Form Modal */}
      {showForm && (
        <ProductionForm
          production={editProduction}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}