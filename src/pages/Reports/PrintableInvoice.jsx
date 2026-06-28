import { useRef } from 'react'
import { X, Printer } from 'lucide-react'
import { formatDate, formatCurrency, formatPakistaniCurrencyWords } from '@/lib/utils'

export default function PrintableInvoice({ sale, onClose }) {
  const invoiceRef = useRef()

  const handlePrint = () => {
    const printContent = invoiceRef.current
    const originalContents = document.body.innerHTML
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - ${sale.invoiceNumber || 'Sale'}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
            body {
              font-family: 'Inter', system-ui, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              color: #1a1a1a;
            }
            .invoice-header {
              border-bottom: 2px solid #1a1a1a;
              padding-bottom: 20px;
              margin-bottom: 20px;
            }
            .invoice-title {
              font-size: 28px;
              font-weight: 800;
              color: #7c3aed;
              text-transform: uppercase;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th {
              text-align: left;
              padding: 12px 8px;
              border-bottom: 2px solid #1a1a1a;
              font-size: 12px;
              text-transform: uppercase;
              color: #666;
            }
            td {
              padding: 12px 8px;
              border-bottom: 1px solid #e5e5e5;
            }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: 700; }
            .text-sm { font-size: 14px; }
            .text-xs { font-size: 12px; }
            .text-gray-500 { color: #666; }
            .text-violet-600 { color: #7c3aed; }
            .text-emerald-600 { color: #059669; }
            .text-red-600 { color: #dc2626; }
            .border-t { border-top: 2px solid #1a1a1a; }
            .mt-4 { margin-top: 16px; }
            .mt-8 { margin-top: 32px; }
            .space-y-2 > * + * { margin-top: 8px; }
            .totals-section { width: 300px; margin-left: auto; }
            @media print {
              body { padding: 20px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `)
    
    printWindow.document.close()
    printWindow.focus()
    
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 500)
  }

  const totalEggs = (sale.stacksSold || 0) * 360 + (sale.looseEggsSold || 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="text-xl font-bold text-gray-900">Invoice Preview</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-violet-500 text-white rounded-xl hover:bg-violet-600 transition-colors flex items-center text-sm font-medium"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print Invoice
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Content */}
        <div className="p-8" ref={invoiceRef}>
          {/* Farm Header */}
          <div className="border-b-2 border-gray-800 pb-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">🐔 PFM Pro Farm</h1>
                <p className="text-gray-600 mt-1">Poultry Farm Management System</p>
                <p className="text-gray-500 text-sm">Farm Address, City, Pakistan</p>
                <p className="text-gray-500 text-sm">Phone: +92-XXXXXXXXXX | Email: farm@pfmpro.com</p>
              </div>
              <div className="text-right">
                <h2 className="text-2xl font-bold text-violet-600 uppercase">INVOICE</h2>
                <p className="text-sm text-gray-500 mt-1">#{sale.invoiceNumber || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Customer & Date Info */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Bill To:</h3>
              <p className="text-lg font-bold text-gray-900">{sale.customerId?.name || 'Walk-in Customer'}</p>
              <p className="text-gray-600">{sale.customerId?.phone || 'N/A'}</p>
              {sale.customerId?.email && <p className="text-gray-600">{sale.customerId.email}</p>}
              {sale.customerId?.address && <p className="text-gray-600">{sale.customerId.address}</p>}
            </div>
            <div className="text-right">
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-gray-500">Invoice Date:</span>
                  <span className="ml-2 font-semibold">{formatDate(sale.date)}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Payment Method:</span>
                  <span className="ml-2 font-semibold capitalize">{sale.paymentMethod?.replace(/_/g, ' ') || 'Cash'}</span>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Payment Status:</span>
                  <span className={`ml-2 font-semibold capitalize ${
                    sale.paymentStatus === 'paid' ? 'text-emerald-600' :
                    sale.paymentStatus === 'partial' ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {sale.paymentStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full mb-6">
            <thead>
              <tr className="border-b-2 border-gray-800">
                <th className="py-3 text-left text-sm font-semibold text-gray-700 uppercase">Item</th>
                <th className="py-3 text-center text-sm font-semibold text-gray-700 uppercase">Qty</th>
                <th className="py-3 text-right text-sm font-semibold text-gray-700 uppercase">Rate (Rs)</th>
                <th className="py-3 text-right text-sm font-semibold text-gray-700 uppercase">Amount (Rs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sale.stacksSold > 0 && (
                <tr>
                  <td className="py-4">
                    <p className="font-semibold text-gray-900">Egg Stacks</p>
                    <p className="text-xs text-gray-500">1 Stack = 360 Eggs</p>
                  </td>
                  <td className="py-4 text-center font-medium">{sale.stacksSold}</td>
                  <td className="py-4 text-right">{formatCurrency(sale.pricePerStack)}</td>
                  <td className="py-4 text-right font-semibold">{formatCurrency(sale.stacksSold * sale.pricePerStack)}</td>
                </tr>
              )}
              {sale.looseEggsSold > 0 && (
                <tr>
                  <td className="py-4">
                    <p className="font-semibold text-gray-900">Loose Eggs</p>
                    <p className="text-xs text-gray-500">Individual eggs</p>
                  </td>
                  <td className="py-4 text-center font-medium">{sale.looseEggsSold}</td>
                  <td className="py-4 text-right">{formatCurrency(sale.pricePerEgg)}</td>
                  <td className="py-4 text-right font-semibold">{formatCurrency(sale.looseEggsSold * sale.pricePerEgg)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals */}
          <div className="border-t-2 border-gray-800 pt-4">
            <div className="w-72 ml-auto space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Eggs:</span>
                <span className="font-medium">{totalEggs} eggs</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{formatCurrency(sale.subtotal || sale.totalAmount + (sale.discount || 0))}</span>
              </div>
              {(sale.discount || 0) > 0 && (
                <div className="flex justify-between text-sm text-red-600">
                  <span>Discount:</span>
                  <span>-{formatCurrency(sale.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t border-gray-300 pt-2">
                <span>Total:</span>
                <span>{formatCurrency(sale.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Paid:</span>
                <span className="font-medium text-emerald-600">{formatCurrency(sale.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Balance:</span>
                <span className={`font-medium ${sale.remainingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {formatCurrency(sale.remainingAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Amount in Words */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-1">Amount in Words:</p>
            <p className="text-sm font-medium text-gray-700 italic">{formatPakistaniCurrencyWords(sale.totalAmount)}</p>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
            <p>Thank you for your business!</p>
            <p className="mt-1">This is a computer-generated invoice.</p>
            <p className="mt-1">Generated on: {new Date().toLocaleString('en-PK')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}