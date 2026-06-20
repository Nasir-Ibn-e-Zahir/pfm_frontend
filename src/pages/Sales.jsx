import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSales } from '../hooks/useSales';
import { useCustomers } from '../hooks/useCustomers';
import { formatDate, formatCurrency } from '../lib/utils';
import { Plus, Edit2, Trash2, FileText } from 'lucide-react';
import SaleForm from '../components/forms/SalesForm';

export default function Sales() {
  const [showForm, setShowForm] = useState(false);
  const [editSale, setEditSale] = useState(null);
  const { sales, isLoading, deleteSale } = useSales();

  const handleEdit = (sale) => {
    setEditSale(sale);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sale?')) {
      deleteSale.mutate(id);
    }
  };O

  const handleCloseForm = () => {
    setShowForm(false);
    setEditSale(null);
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
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-gray-500 mt-1">Track egg sales</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Record Sale
        </button>
      </div>

      {/* Sales Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Date</th>
                <th className="table-header">Customer</th>
                <th className="table-header">Crates</th>
                <th className="table-header">Price/Crate</th>
                <th className="table-header">Total</th>
                <th className="table-header">Paid</th>
                <th className="table-header">Remaining</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan="8" className="table-cell text-center text-gray-500">
                    No sales recorded yet
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale._id} className="hover:bg-gray-50">
                    <td className="table-cell">{formatDate(sale.date)}</td>
                    <td className="table-cell">
                      <Link
                        to={`/customer-ledger/${sale.customerId?._id}`}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        {sale.customerId?.name || 'Unknown'}
                      </Link>
                    </td>
                    <td className="table-cell">{sale.cratesSold}</td>
                    <td className="table-cell">{formatCurrency(sale.pricePerCrate)}</td>
                    <td className="table-cell font-medium">
                      {formatCurrency(sale.totalAmount)}
                    </td>
                    <td className="table-cell text-green-600">
                      {formatCurrency(sale.paidAmount)}
                    </td>
                    <td className="table-cell">
                      <span className={sale.remainingAmount > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                        {formatCurrency(sale.remainingAmount)}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <button
                        onClick={() => handleEdit(sale)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(sale._id)}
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

      {/* Sale Form Modal */}
      {showForm && (
        <SaleForm
          sale={editSale}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}