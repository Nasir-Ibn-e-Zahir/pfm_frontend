import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/dashboardService'
import { productionService } from '@/services/productionService'
import { salesService } from '@/services/salesService'
import { expenseService } from '@/services/expenseService'
import { inventoryService } from '@/services/inventoryService'
import { formatDate, formatCurrency, formatNumber } from '@/lib/utils'

import {
  FileText, Download, Calendar, TrendingUp, DollarSign,  Egg,
  AlertTriangle, Loader2, Printer, ChevronDown, ChevronUp,
  ShoppingCart, TrendingDown
} from 'lucide-react'
import PrintableInvoice from './PrintableInvoice'

export default function Reports() {
  const [downloading, setDownloading] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [expandedSection, setExpandedSection] = useState(null)
  const [selectedSale, setSelectedSale] = useState(null)
  const [showInvoice, setShowInvoice] = useState(false)

  // Fetch all data
  const { data: dashboard } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getDashboard(),
    select: (data) => data.data,
  })

  const { data: productionData } = useQuery({
    queryKey: ['productions', { limit: 100 }],
    queryFn: () => productionService.getAll({ limit: 100, sortBy: 'date', order: 'desc' }),
    select: (data) => data.data?.productions || data.data || [],
  })

  const { data: salesData } = useQuery({
    queryKey: ['sales'],
    queryFn: salesService.getAll,
    select: (data) => data.data || [],
  })

  const { data: expensesData } = useQuery({
    queryKey: ['expenses'],
    queryFn: expenseService.getAll,
    select: (data) => data.data || [],
  })

  const { data: inventoryData } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryService.getAll,
    select: (data) => data.data || [],
  })

  // ===== DATE FILTERING =====
  const now = new Date()
  const getDateRange = (period) => {
    const end = new Date()
    let start = new Date()
    
    switch(period) {
      case 'week':
        start.setDate(start.getDate() - 7)
        break
      case 'month':
        start.setMonth(start.getMonth() - 1)
        break
      case 'quarter':
        start.setMonth(start.getMonth() - 3)
        break
      case 'year':
        start.setFullYear(start.getFullYear() - 1)
        break
      default:
        start.setMonth(start.getMonth() - 1)
    }
    return { start, end }
  }

  const { start, end } = getDateRange(selectedPeriod)

  // ===== FILTERED DATA =====
  const productions = (productionData || []).filter(p => {
    const date = new Date(p.date)
    return date >= start && date <= end
  })

  const sales = (salesData || []).filter(s => {
    const date = new Date(s.date)
    return date >= start && date <= end
  })

  const expenses = (expensesData || []).filter(e => {
    const date = new Date(e.date)
    return date >= start && date <= end
  })

  // ===== WEEKLY CALCULATIONS =====
  const weeklyData = useMemo(() => {
    const weeks = {}
    const weekStart = new Date(start)
    
    while (weekStart <= end) {
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)
      const weekKey = `${weekStart.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - ${weekEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
      
      const weekProductions = productions.filter(p => {
        const d = new Date(p.date)
        return d >= weekStart && d <= weekEnd
      })
      
      const weekSales = sales.filter(s => {
        const d = new Date(s.date)
        return d >= weekStart && d <= weekEnd
      })
      
      const weekExpenses = expenses.filter(e => {
        const d = new Date(e.date)
        return d >= weekStart && d <= weekEnd
      })
      
      const totalEggs = weekProductions.reduce((sum, p) => sum + (p.totalEggs || 0), 0)
      const totalRevenue = weekSales.reduce((sum, s) => sum + (s.totalAmount || 0), 0)
      const totalExpenses = weekExpenses.reduce((sum, e) => sum + (e.amount || 0), 0)
      const totalStacksSold = weekSales.reduce((sum, s) => sum + (s.stacksSold || 0), 0)
      const totalDied = weekProductions.reduce((sum, p) => sum + (p.diedHens || 0), 0)
      
      weeks[weekKey] = {
        productions: weekProductions.length,
        totalEggs,
        totalRevenue,
        totalExpenses,
        profit: totalRevenue - totalExpenses,
        totalStacksSold,
        totalDied,
        salesCount: weekSales.length,
      }
      
      weekStart.setDate(weekStart.getDate() + 7)
    }
    
    return weeks
  }, [productions, sales, expenses, start, end])

  // ===== MONTHLY CALCULATIONS =====
  const monthlyData = useMemo(() => {
    const months = {}
    
    productions.forEach(p => {
      const date = new Date(p.date)
      const monthKey = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
      
      if (!months[monthKey]) {
        months[monthKey] = {
          totalEggs: 0,
          productionCount: 0,
          totalDied: 0,
          totalRevenue: 0,
          totalExpenses: 0,
          salesCount: 0,
          totalStacksSold: 0,
        }
      }
      
      months[monthKey].totalEggs += p.totalEggs || 0
      months[monthKey].productionCount++  
      months[monthKey].totalDied += p.diedHens || 0
    })
    
    sales.forEach(s => {
      const date = new Date(s.date)
      const monthKey = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
      
      if (!months[monthKey]) {
        months[monthKey] = {
          totalEggs: 0, productionCount: 0, totalDied: 0,
          totalRevenue: 0, totalExpenses: 0, salesCount: 0, totalStacksSold: 0,
        }
      }
      
      months[monthKey].totalRevenue += s.totalAmount || 0
      months[monthKey].salesCount++
      months[monthKey].totalStacksSold += s.stacksSold || 0
    })
    
    expenses.forEach(e => {
      const date = new Date(e.date)
      const monthKey = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
      
      if (!months[monthKey]) {
        months[monthKey] = {
          totalEggs: 0, productionCount: 0, totalDied: 0,
          totalRevenue: 0, totalExpenses: 0, salesCount: 0, totalStacksSold: 0,
        }
      }
      
      months[monthKey].totalExpenses += e.amount || 0
    })
    
    return months
  }, [productions, sales, expenses])

  // ===== TOTALS =====
  const totals = {
    eggs: productions.reduce((sum, p) => sum + (p.totalEggs || 0), 0),
    revenue: sales.reduce((sum, s) => sum + (s.totalAmount || 0), 0),
    expenses: expenses.reduce((sum, e) => sum + (e.amount || 0), 0),
    stacksSold: sales.reduce((sum, s) => sum + (s.stacksSold || 0), 0),
    died: productions.reduce((sum, p) => sum + (p.diedHens || 0), 0),
    productionDays: productions.length,
    salesCount: sales.length,
    expensesCount: expenses.length,
  }

  // ===== DOWNLOAD HANDLERS =====
  const handleDownload = async (type, format = 'json') => {
    setDownloading(type)
    try {
      let data = null
      let filename = ''
      
      switch(type) {
        case 'production':
          data = productions
          filename = `production-report-${formatDate(new Date())}`
          break
        case 'sales':
          data = sales
          filename = `sales-report-${formatDate(new Date())}`
          break
        case 'expenses':
          data = expenses
          filename = `expenses-report-${formatDate(new Date())}`
          break
        case 'weekly':
          data = weeklyData
          filename = `weekly-report-${formatDate(new Date())}`
          break
        case 'monthly':
          data = monthlyData
          filename = `monthly-report-${formatDate(new Date())}`
          break
        case 'summary':
          data = { totals, period: selectedPeriod, generatedAt: new Date().toISOString() }
          filename = `summary-report-${formatDate(new Date())}`
          break
        default:
          data = { totals }
          filename = `report-${formatDate(new Date())}`
      }
      
      let content = ''
      let mimeType = 'application/json'
      let ext = 'json'
      
      if (format === 'csv') {
        mimeType = 'text/csv'
        ext = 'csv'
        
        if (Array.isArray(data)) {
          if (data.length > 0) {
            const headers = Object.keys(data[0]).filter(k => k !== '_id' && k !== '__v')
            content = headers.join(',') + '\n'
            data.forEach(row => {
              content += headers.map(h => {
                const val = typeof row[h] === 'object' ? JSON.stringify(row[h]) : row[h]
                return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val
              }).join(',') + '\n'
            })
          }
        } else if (typeof data === 'object') {
          content = 'Key,Value\n'
          Object.entries(data).forEach(([key, value]) => {
            if (typeof value === 'object') {
              Object.entries(value).forEach(([k, v]) => {
                content += `"${key}_${k}","${v}"\n`
              })
            } else {
              content += `"${key}","${value}"\n`
            }
          })
        }
      } else {
        content = JSON.stringify(data, null, 2)
      }
      
      const blob = new Blob([content], { type: mimeType })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}.${ext}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Download failed:', error)
      alert('Failed to download report. Please try again.')
    } finally {
      setDownloading(null)
    }
  }

  const handlePrintInvoice = (sale) => {
    setSelectedSale(sale)
    setShowInvoice(true)
  }

  // ===== PERIOD LABELS =====
  const periodLabels = {
    week: 'Weekly',
    month: 'Monthly',
    quarter: 'Quarterly',
    year: 'Yearly'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">Reports</h1>
          <p className="text-gray-500 mt-1">Generate, view and download reports</p>
        </div>
        <div className="flex items-center space-x-2 bg-white rounded-xl border border-gray-200 p-1">
          {Object.entries(periodLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedPeriod(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedPeriod === key
                  ? 'bg-emerald-500 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Eggs', value: formatNumber(totals.eggs), icon: Egg, color: 'text-amber-500' },
          { label: 'Production Days', value: totals.productionDays, icon: TrendingUp, color: 'text-emerald-500' },
          { label: 'Total Revenue', value: formatCurrency(totals.revenue), icon: DollarSign, color: 'text-blue-500' },
          { label: 'Total Expenses', value: formatCurrency(totals.expenses), icon: TrendingDown, color: 'text-rose-500' },
          { label: 'Stacks Sold', value: totals.stacksSold, icon: ShoppingCart, color: 'text-violet-500' },
          { label: 'Died Hens', value: totals.died, icon: AlertTriangle, color: 'text-red-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <stat.icon className={`h-5 w-5 ${stat.color} mb-2`} />
            <p className="text-xs text-gray-500">{stat.label}</p>
            <p className="text-lg font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Profit Summary */}
      <div className="bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-emerald-100 text-sm">Total Revenue</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(totals.revenue)}</p>
          </div>
          <div>
            <p className="text-emerald-100 text-sm">Total Expenses</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(totals.expenses)}</p>
          </div>
          <div>
            <p className="text-emerald-100 text-sm">Net {totals.revenue - totals.expenses >= 0 ? 'Profit' : 'Loss'}</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(totals.revenue - totals.expenses)}</p>
          </div>
        </div>
      </div>

      {/* Weekly Breakdown */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <button
          onClick={() => setExpandedSection(expandedSection === 'weekly' ? null : 'weekly')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <Calendar className="h-6 w-6 text-emerald-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Weekly Breakdown</h3>
              <p className="text-sm text-gray-500">{Object.keys(weeklyData).length} weeks</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('weekly', 'csv'); }}
              disabled={downloading === 'weekly'}
              className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 disabled:opacity-50"
            >
              {downloading === 'weekly' ? <Loader2 className="h-3 w-3 animate-spin" /> : 'CSV'}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('weekly', 'json'); }}
              disabled={downloading === 'weekly'}
              className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
            >
              {downloading === 'weekly' ? <Loader2 className="h-3 w-3 animate-spin" /> : 'JSON'}
            </button>
            {expandedSection === 'weekly' ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
          </div>
        </button>
        
        {expandedSection === 'weekly' && (
          <div className="overflow-x-auto border-t">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Week</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Prod. Days</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total Eggs</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Stacks Sold</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Revenue</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Expenses</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Profit</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Died</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(weeklyData).map(([week, data]) => (
                  <tr key={week} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{week}</td>
                    <td className="px-4 py-3 text-sm text-center">{data.productions}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatNumber(data.totalEggs)}</td>
                    <td className="px-4 py-3 text-sm text-right">{data.totalStacksSold}</td>
                    <td className="px-4 py-3 text-sm text-right text-emerald-600 font-medium">{formatCurrency(data.totalRevenue)}</td>
                    <td className="px-4 py-3 text-sm text-right text-rose-600">{formatCurrency(data.totalExpenses)}</td>
                    <td className={`px-4 py-3 text-sm text-right font-semibold ${data.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(data.profit)}
                    </td>
                    <td className="px-4 py-3 text-sm text-center">{data.totalDied}</td>
                    <td className="px-4 py-3 text-sm text-center">{data.salesCount}</td>
                  </tr>
                ))}
                <tr className="bg-gray-50 font-semibold">
                  <td className="px-4 py-3 text-sm">TOTAL</td>
                  <td className="px-4 py-3 text-sm text-center">{totals.productionDays}</td>
                  <td className="px-4 py-3 text-sm text-right">{formatNumber(totals.eggs)}</td>
                  <td className="px-4 py-3 text-sm text-right">{totals.stacksSold}</td>
                  <td className="px-4 py-3 text-sm text-right text-emerald-600">{formatCurrency(totals.revenue)}</td>
                  <td className="px-4 py-3 text-sm text-right text-rose-600">{formatCurrency(totals.expenses)}</td>
                  <td className={`px-4 py-3 text-sm text-right ${totals.revenue - totals.expenses >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(totals.revenue - totals.expenses)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center">{totals.died}</td>
                  <td className="px-4 py-3 text-sm text-center">{totals.salesCount}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Monthly Breakdown */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <button
          onClick={() => setExpandedSection(expandedSection === 'monthly' ? null : 'monthly')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <Calendar className="h-6 w-6 text-blue-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Monthly Breakdown</h3>
              <p className="text-sm text-gray-500">{Object.keys(monthlyData).length} months</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('monthly', 'csv'); }}
              disabled={downloading === 'monthly'}
              className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 disabled:opacity-50"
            >
              {downloading === 'monthly' ? <Loader2 className="h-3 w-3 animate-spin" /> : 'CSV'}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload('monthly', 'json'); }}
              disabled={downloading === 'monthly'}
              className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
            >
              {downloading === 'monthly' ? <Loader2 className="h-3 w-3 animate-spin" /> : 'JSON'}
            </button>
            {expandedSection === 'monthly' ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
          </div>
        </button>
        
        {expandedSection === 'monthly' && (
          <div className="overflow-x-auto border-t">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Month</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Prod. Days</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total Eggs</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Avg Eggs/Day</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Revenue</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Expenses</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Profit</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Stacks Sold</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Died</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(monthlyData).map(([month, data]) => (
                  <tr key={month} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{month}</td>
                    <td className="px-4 py-3 text-sm text-center">{data.productionCount}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatNumber(data.totalEggs)}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      {data.productionCount > 0 ? formatNumber(Math.round(data.totalEggs / data.productionCount)) : 0}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-emerald-600 font-medium">{formatCurrency(data.totalRevenue)}</td>
                    <td className="px-4 py-3 text-sm text-right text-rose-600">{formatCurrency(data.totalExpenses)}</td>
                    <td className={`px-4 py-3 text-sm text-right font-semibold ${data.totalRevenue - data.totalExpenses >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(data.totalRevenue - data.totalExpenses)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">{data.totalStacksSold}</td>
                    <td className="px-4 py-3 text-sm text-center">{data.totalDied}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sales with Print Option */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center space-x-3">
            <ShoppingCart className="h-6 w-6 text-violet-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Recent Sales</h3>
              <p className="text-sm text-gray-500">{sales.length} sales in this period</p>
            </div>
          </div>
          <button
            onClick={() => handleDownload('sales', 'csv')}
            disabled={downloading === 'sales'}
            className="px-4 py-2 text-sm font-medium bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 disabled:opacity-50 flex items-center"
          >
            {downloading === 'sales' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
            Export Sales
          </button>
        </div>
        
        <div className="overflow-x-auto border-t">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Invoice</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Customer</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Stacks</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales.slice(0, 20).map((sale) => (
                <tr key={sale._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{formatDate(sale.date)}</td>
                  <td className="px-4 py-3 text-sm font-mono text-xs text-gray-500">{sale.invoiceNumber || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm font-medium">{sale.customerId?.name || 'Unknown'}</td>
                  <td className="px-4 py-3 text-sm text-center">{sale.stacksSold || 0}</td>
                  <td className="px-4 py-3 text-sm text-right font-semibold">{formatCurrency(sale.totalAmount)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      sale.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                      sale.paymentStatus === 'partial' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {sale.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handlePrintInvoice(sale)}
                      className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                      title="Print Invoice"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Download Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Production CSV', type: 'production', format: 'csv', icon: Egg },
          { label: 'Sales CSV', type: 'sales', format: 'csv', icon: ShoppingCart },
          { label: 'Expenses CSV', type: 'expenses', format: 'csv', icon: DollarSign },
          { label: 'Weekly CSV', type: 'weekly', format: 'csv', icon: Calendar },
          { label: 'Monthly CSV', type: 'monthly', format: 'csv', icon: Calendar },
          { label: 'Summary JSON', type: 'summary', format: 'json', icon: FileText },
        ].map((btn, i) => (
          <button
            key={i}
            onClick={() => handleDownload(btn.type, btn.format)}
            disabled={downloading === btn.type}
            className="flex items-center justify-center px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm font-medium"
          >
            {downloading === btn.type ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <btn.icon className="h-4 w-4 mr-2 text-gray-500" />
            )}
            {btn.label}
          </button>
        ))}
      </div>

      {/* Printable Invoice Modal */}
      {showInvoice && selectedSale && (
        <PrintableInvoice
          sale={selectedSale}
          onClose={() => { setShowInvoice(false); setSelectedSale(null); }}
        />
      )}
    </div>
  )
}