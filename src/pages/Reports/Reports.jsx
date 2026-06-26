import { useState } from 'react'
import { FileText, Download, Calendar, TrendingUp, DollarSign, Users, Egg, AlertTriangle, Loader2 } from 'lucide-react'
import { useDashboard } from '@/hooks/useDashboard'
import { useProductions } from '@/hooks/useProductions'
import { useSales } from '@/hooks/useSales'
import { formatDate, formatCurrency, formatNumber } from '@/lib/utils'
import api from '@/lib/axios'

export default function Reports() {
  const [downloading, setDownloading] = useState(null)
  const { data: dashboard } = useDashboard()
  const { data: productionData } = useProductions({ limit: 100 })
  const { data: salesData } = useSales()

  const handleDownload = async (reportType, format = 'json') => {
    setDownloading(reportType)
    try {
      let url = ''
      let filename = ''
      
      switch(reportType) {
        case 'production-weekly':
          url = '/production?limit=7&sortBy=date&order=desc'
          filename = `weekly-production-${formatDate(new Date())}.json`
          break
        case 'production-monthly':
          const monthAgo = new Date()
          monthAgo.setMonth(monthAgo.getMonth() - 1)
          url = `/production?startDate=${monthAgo.toISOString()}&sortBy=date&order=desc`
          filename = `monthly-production-${formatDate(new Date())}.json`
          break
        case 'sales-weekly':
          url = '/sales'
          filename = `weekly-sales-${formatDate(new Date())}.json`
          break
        case 'sales-monthly':
          url = '/sales'
          filename = `monthly-sales-${formatDate(new Date())}.json`
          break
        case 'dashboard-summary':
          url = '/dashboard'
          filename = `dashboard-summary-${formatDate(new Date())}.json`
          break
        default:
          url = '/dashboard'
          filename = `report-${formatDate(new Date())}.json`
      }
      
      const response = await api.get(url)
      
      // Create downloadable content
      let content = ''
      let mimeType = 'application/json'
      let fileExt = 'json'
      
      if (format === 'csv') {
        mimeType = 'text/csv'
        fileExt = 'csv'
        
        // Convert to CSV
        const data = response.data || response
        
        if (Array.isArray(data)) {
          if (data.length > 0) {
            const headers = Object.keys(data[0])
            content = headers.join(',') + '\n'
            data.forEach(row => {
              content += headers.map(h => {
                const val = row[h]
                return typeof val === 'string' ? `"${val}"` : val
              }).join(',') + '\n'
            })
          }
        } else {
          const flatten = (obj, prefix = '') => {
            let result = []
            for (let key in obj) {
              const value = obj[key]
              const newKey = prefix ? `${prefix}_${key}` : key
              if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                result = result.concat(flatten(value, newKey))
              } else {
                result.push({ key: newKey, value: JSON.stringify(value) })
              }
            }
            return result
          }
          const flatData = flatten(data)
          content = 'Key,Value\n' + flatData.map(d => `"${d.key}","${d.value}"`).join('\n')
        }
        
        filename = filename.replace('.json', '.csv')
      } else {
        content = JSON.stringify(response.data || response, null, 2)
      }
      
      // Download file
      const blob = new Blob([content], { type: mimeType })
      const url_download = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url_download
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url_download)
      
    } catch (error) {
      console.error('Download failed:', error)
      alert('Failed to download report. Please try again.')
    } finally {
      setDownloading(null)
    }
  }

  const reports = [
    {
      title: 'Weekly Production Report',
      desc: 'Last 7 days egg production data',
      icon: '🥚',
      color: 'from-emerald-400 to-emerald-600',
      type: 'production-weekly',
      formats: ['json', 'csv']
    },
    {
      title: 'Monthly Production Report',
      desc: 'Last 30 days production analysis',
      icon: '📊',
      color: 'from-amber-400 to-amber-600',
      type: 'production-monthly',
      formats: ['json', 'csv']
    },
    {
      title: 'Weekly Sales Report',
      desc: 'Recent sales transactions',
      icon: '💰',
      color: 'from-blue-400 to-blue-600',
      type: 'sales-weekly',
      formats: ['json', 'csv']
    },
    {
      title: 'Monthly Sales Report',
      desc: 'Monthly revenue and customer data',
      icon: '📈',
      color: 'from-violet-400 to-violet-600',
      type: 'sales-monthly',
      formats: ['json', 'csv']
    },
    {
      title: 'Dashboard Summary',
      desc: 'Complete farm overview & analytics',
      icon: '📋',
      color: 'from-cyan-400 to-cyan-600',
      type: 'dashboard-summary',
      formats: ['json', 'csv']
    },
    {
      title: 'Profit & Loss Statement',
      desc: 'Revenue vs Expenses breakdown',
      icon: '💎',
      color: 'from-rose-400 to-rose-600',
      type: 'dashboard-summary',
      formats: ['json']
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-display">Reports</h1>
        <p className="text-gray-500 mt-1">Generate and download detailed reports</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <Egg className="h-5 w-5 text-amber-500" />
            <span className="text-sm text-gray-500">Total Eggs</span>
          </div>
          <p className="text-xl font-bold mt-2">{formatNumber(dashboard?.overview?.totalEggsProduced || 0)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-gray-500">Revenue</span>
          </div>
          <p className="text-xl font-bold mt-2">{formatCurrency(dashboard?.overview?.totalRevenue || 0)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-violet-500" />
            <span className="text-sm text-gray-500">Active Birds</span>
          </div>
          <p className="text-xl font-bold mt-2">{formatNumber(dashboard?.overview?.totalBirds || 0)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <span className="text-sm text-gray-500">Mortality Rate</span>
          </div>
          <p className="text-xl font-bold mt-2">{dashboard?.mortality?.mortalityRate || 0}%</p>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl">{report.icon}</div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${report.color} text-white`}>
                Report
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{report.title}</h3>
            <p className="text-sm text-gray-500 mb-6">{report.desc}</p>
            
            <div className="flex items-center space-x-2">
              {report.formats.map((format) => (
                <button
                  key={format}
                  onClick={() => handleDownload(report.type, format)}
                  disabled={downloading === report.type}
                  className={`flex-1 flex items-center justify-center px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    format === 'json' 
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {downloading === report.type ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  ) : (
                    <Download className="h-4 w-4 mr-1" />
                  )}
                  {format.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}