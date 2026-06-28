import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { salesService } from '@/services/salesService'
import { formatDate, formatCurrency } from '@/lib/utils'
import { ArrowLeft, Phone, Mail, FileText, Printer } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import PrintableInvoice from '@/pages/Reports/PrintableInvoice'

export default function CustomerLedger() {
  const { id } = useParams()
  const [selectedSale, setSelectedSale] = useState(null)
  const [showInvoice, setShowInvoice] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['customerLedger', id],
    queryFn: () => salesService.getLedger(id),
    select: (res) => res.data,
  })

  if (isLoading) return <LoadingSpinner />

  if (!data || !data.customer) {
    return (
      <div className="text-center py-16">
        <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">No transactions found</h3>
        <Link to="/customers" className="text-emerald-600 hover:text-emerald-700 mt-2 inline-block">
          Back to Customers
        </Link>
      </div>
    )
  }

  const { customer, summary, transactions } = data

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/customers" className="flex items-center text-emerald-600 hover:text-emerald-700 mb-2 text-sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Customers
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Customer Ledger</h1>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{customer?.name}</h2>
            <div className="mt-2 space-y-1">
              {customer?.phone && (
                <div className="flex items-center text-gray-600">
                  <Phone className="h-4 w-4 mr-2" />
                  {customer.phone}
                </div>
              )}
              {customer?.email && (
                <div className="flex items-center text-gray-600">
                  <Mail className="h-4 w-4 mr-2" />
                  {customer.email}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Outstanding Balance</p>
            <p className={`text-3xl font-bold ${(summary?.remainingBalance || 0) > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
              {formatCurrency(summary?.remainingBalance || 0)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Transactions', value: summary?.totalTransactions || 0 },
          { label: 'Total Stacks', value: summary?.totalStacksSold || 0 },
          { label: 'Total Amount', value: formatCurrency(summary?.totalAmount || 0) },
          { label: 'Total Paid', value: formatCurrency(summary?.totalPaid || 0) },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Invoice</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Stacks</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Loose Eggs</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Paid</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Balance</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(!transactions || transactions.length === 0) ? (
                <tr>
                  <td colSpan="9" className="px-4 py-8 text-center text-gray-500">No transactions yet</td>
                </tr>
              ) : (
                transactions.map((txn) => (
                  <tr key={txn._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{formatDate(txn.date)}</td>
                    <td className="px-4 py-3 text-sm font-mono text-xs text-gray-500">{txn.invoiceNumber || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-center">{txn.stacksSold || 0}</td>
                    <td className="px-4 py-3 text-sm text-center">{txn.looseEggsSold || 0}</td>
                    <td className="px-4 py-3 text-sm text-right font-semibold">{formatCurrency(txn.totalAmount)}</td>
                    <td className="px-4 py-3 text-sm text-right text-emerald-600">{formatCurrency(txn.paidAmount)}</td>
                    <td className={`px-4 py-3 text-sm text-right font-medium ${txn.remainingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {formatCurrency(txn.remainingAmount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        txn.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                        txn.paymentStatus === 'partial' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {txn.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => { setSelectedSale(txn); setShowInvoice(true); }}
                        className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                        title="Print Invoice"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showInvoice && selectedSale && (
        <PrintableInvoice sale={selectedSale} onClose={() => { setShowInvoice(false); setSelectedSale(null); }} />
      )}
    </div>
  )
}