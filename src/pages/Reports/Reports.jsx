import { FileText, Download } from 'lucide-react'

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-display">Reports</h1>
        <p className="text-gray-500 mt-1">Generate and download reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { title: 'Production Report', desc: 'Daily egg production summary', icon: '🥚' },
          { title: 'Sales Report', desc: 'Revenue and transaction details', icon: '💰' },
          { title: 'Expense Report', desc: 'Categorized expense breakdown', icon: '📊' },
          { title: 'Customer Ledger', desc: 'Individual customer statements', icon: '👥' },
          { title: 'Mortality Report', desc: 'Flock health and mortality data', icon: '🏥' },
          { title: 'Profit & Loss', desc: 'Complete financial overview', icon: '📈' },
        ].map((report, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 card-hover">
            <div className="text-4xl mb-4">{report.icon}</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{report.title}</h3>
            <p className="text-sm text-gray-500 mb-4">{report.desc}</p>
            <button className="flex items-center text-emerald-600 hover:text-emerald-700 font-medium text-sm">
              <Download className="h-4 w-4 mr-2" />
              Generate Report
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}