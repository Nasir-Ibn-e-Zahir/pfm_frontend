import { useParams, Link } from 'react-router-dom';
import { useCustomerLedger } from '../hooks/useSales';
import { formatDate, formatCurrency } from '../lib/utils';
import { ArrowLeft, Phone, FileText } from 'lucide-react';

export default function CustomerLedger() {
  const { id } = useParams();
  const { data, isLoading, isError } = useCustomerLedger(id);
  const ledger = data?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isError || !ledger) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">Ledger not found</h3>
        <Link to="/customers" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
          Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/customers"
            className="flex items-center text-blue-600 hover:text-blue-800 mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Customers
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Customer Ledger
          </h1>
        </div>
      </div>

      {/* Customer Info */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">{ledger.customer.name}</h2>
            <div className="flex items-center text-gray-500 mt-1">
              <Phone className="h-4 w-4 mr-2" />
              {ledger.customer.phone}
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Outstanding Balance</p>
            <p className={`text-2xl font-bold ${ledger.summary.remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {formatCurrency(ledger.summary.remainingBalance)}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-500">Total Crates</p>
          <p className="text-2xl font-bold">{ledger.summary.totalCrates}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Total Amount</p>
          <p className="text-2xl font-bold">{formatCurrency(ledger.summary.totalAmount)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Total Paid</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(ledger.summary.totalPaid)}</p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card overflow-hidden">
        <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Date</th>
                <th className="table-header">Crates</th>
                <th className="table-header">Price/Crate</th>
                <th className="table-header">Total</th>
                <th className="table-header">Paid</th>
                <th className="table-header">Remaining</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {ledger.transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="table-cell text-center text-gray-500">
                    No transactions yet
                  </td>
                </tr>
              ) : (
                ledger.transactions.map((txn, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="table-cell">{formatDate(txn.date)}</td>
                    <td className="table-cell">{txn.cratesSold}</td>
                    <td className="table-cell">{formatCurrency(txn.pricePerCrate)}</td>
                    <td className="table-cell font-medium">{formatCurrency(txn.totalAmount)}</td>
                    <td className="table-cell text-green-600">{formatCurrency(txn.paidAmount)}</td>
                    <td className="table-cell">
                      <span className={txn.remainingAmount > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                        {formatCurrency(txn.remainingAmount)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}