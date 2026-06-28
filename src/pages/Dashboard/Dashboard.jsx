import { useDashboard, useProductionTrends } from '@/hooks/useDashboard'
import { useQuery } from '@tanstack/react-query'
import { inventoryService } from '@/services/inventoryService'
import { expenseService } from '@/services/expenseService'
import { formatCurrency, formatNumber} from '@/lib/utils'
import {
  TrendingUp, DollarSign, Egg, Package,
  Users, AlertTriangle, 
  ShoppingCart, Receipt, TrendingDown
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#14b8a6']

export default function Dashboard() {
  const { data: dashboard, isLoading: dashboardLoading } = useDashboard()
  const { data: trends } = useProductionTrends(30)
  
  // Fetch inventory data
  const { data: inventoryItems, isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryService.getAll,
    select: (data) => data.data || data,
  })
  
  // Fetch expense data
  const { data: expenses, isLoading: expensesLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: expenseService.getAll,
    select: (data) => data.data || data,
  })

  if (dashboardLoading || inventoryLoading || expensesLoading) return <LoadingSpinner />

  if (!dashboard) return null

  // ===== PRODUCTION CALCULATIONS =====
  const totalEggsProduced = dashboard.overview?.totalEggsProduced || 0
  const totalStacksProduced = Math.floor(totalEggsProduced / 360)
  const remainingAfterStacks = totalEggsProduced % 360
  const totalCratesRemaining = Math.floor(remainingAfterStacks / 30)
  const remainingLooseEggs = remainingAfterStacks % 30
  
  const currentStock = dashboard.overview?.currentStock || 0
  const stockStacks = Math.floor(currentStock / 360)
  const stockRemainingAfterStacks = currentStock % 360
  const stockCrates = Math.floor(stockRemainingAfterStacks / 30)
  const stockLooseEggs = stockRemainingAfterStacks % 30

  const totalStacksSold = dashboard.overview?.totalStacksSold || 0

  // ===== INVENTORY CALCULATIONS =====
  const inventoryItemsList = inventoryItems || []
  const totalInventoryValue = inventoryItemsList.reduce((sum, item) => sum + (item.totalCost || 0), 0)
  const inventoryByCategory = {}
  inventoryItemsList.forEach(item => {
    const cat = item.category || 'other'
    inventoryByCategory[cat] = (inventoryByCategory[cat] || 0) + (item.totalCost || 0)
  })
  const inventoryCategoryData = Object.entries(inventoryByCategory).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    value
  }))
  const lowStockItems = inventoryItemsList.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock')
  const availableItems = inventoryItemsList.filter(i => i.status === 'available')

  // ===== EXPENSE CALCULATIONS =====
  const expensesList = expenses || []
  const totalExpenses = expensesList.reduce((sum, e) => sum + (e.amount || 0), 0)
  const expensesByCategory = {}
  expensesList.forEach(e => {
    const cat = e.category || 'other'
    expensesByCategory[cat] = (expensesByCategory[cat] || 0) + (e.amount || 0)
  })
  const expenseCategoryData = Object.entries(expensesByCategory)
    .map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }))
    .sort((a, b) => b.value - a.value)
  
  // Monthly expenses (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentExpenses = expensesList.filter(e => new Date(e.date) >= thirtyDaysAgo)
  const monthlyExpenses = recentExpenses.reduce((sum, e) => sum + (e.amount || 0), 0)

  // ===== STATS CARDS =====
  const statsCards = [
    {
      title: 'Total Production',
      value: `${totalStacksProduced}.${totalCratesRemaining}.${remainingLooseEggs}`,
      subValue: `(${formatNumber(totalEggsProduced)} eggs)`,
      icon: Egg,
      color: 'from-amber-400 to-amber-600',
    },
    {
      title: 'Current Stock',
      value: `${stockStacks}.${stockCrates}.${stockLooseEggs}`,
      subValue: `(${formatNumber(currentStock)} eggs)`,
      icon: Package,
      color: 'from-emerald-400 to-emerald-600',
    },
    {
      title: 'Stacks Sold',
      value: formatNumber(totalStacksSold),
      subValue: `Revenue: ${formatCurrency(dashboard.overview?.totalRevenue || 0)}`,
      icon: DollarSign,
      color: 'from-blue-400 to-blue-600',
    },
    {
      title: 'Active Birds',
      value: formatNumber(dashboard.overview?.totalBirds || 0),
      subValue: `Mortality: ${dashboard.mortality?.mortalityRate || 0}%`,
      icon: Users,
      color: 'from-violet-400 to-violet-600',
    },
    {
      title: 'Inventory Value',
      value: formatCurrency(totalInventoryValue),
      subValue: `${inventoryItemsList.length} items (${lowStockItems.length} low stock)`,
      icon: ShoppingCart,
      color: 'from-orange-400 to-orange-600',
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(totalExpenses),
      subValue: `Monthly: ${formatCurrency(monthlyExpenses)}`,
      icon: Receipt,
      color: 'from-rose-400 to-rose-600',
    },
  ]

  const revenueData = [
    { name: 'Paid', value: dashboard.overview?.totalPaid || 0 },
    { name: 'Receivable', value: dashboard.overview?.totalReceivable || 0 },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-display">Dashboard</h1>
        <p className="text-gray-500 mt-1">Complete farm overview and analytics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <div key={index} className="stat-card card-hover">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.subValue}</p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Production Trend */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Production Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trends?.trends || []}>
              <defs>
                <linearGradient id="colorEggs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={(val) => new Date(val).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                formatter={(value) => [formatNumber(value), 'Eggs']}
                labelFormatter={(label) => new Date(label).toLocaleDateString('en-IN', { dateStyle: 'long' })}
              />
              <Area type="monotone" dataKey="totalEggs" stroke="#22c55e" strokeWidth={2} fill="url(#colorEggs)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Distribution */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={revenueData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {revenueData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 - Expense Breakdown & Inventory Value */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Breakdown by Category */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Expense Breakdown</h3>
            <span className="text-sm font-bold text-rose-600">{formatCurrency(totalExpenses)}</span>
          </div>
          {expenseCategoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expenseCategoryData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(val) => formatCurrency(val)} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {expenseCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">
              <div className="text-center">
                <Receipt className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No expenses recorded yet</p>
              </div>
            </div>
          )}
        </div>

        {/* Inventory Value by Category */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Inventory Value by Category</h3>
            <span className="text-sm font-bold text-orange-600">{formatCurrency(totalInventoryValue)}</span>
          </div>
          {inventoryCategoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={inventoryCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                >
                  {inventoryCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">
              <div className="text-center">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No inventory items yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 3 - FCR & Today */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* FCR Trend */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">FCR Trend (g/hen/day)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends?.trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={(val) => new Date(val).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Line type="monotone" dataKey="fcrPerHen" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Inventory & Expense Summary */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Financial Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-emerald-600" />
                <span className="text-sm font-medium text-gray-700">Total Revenue</span>
              </div>
              <span className="text-lg font-bold text-emerald-600">{formatCurrency(dashboard.overview?.totalRevenue || 0)}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-rose-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <TrendingDown className="h-5 w-5 text-rose-600" />
                <span className="text-sm font-medium text-gray-700">Total Expenses</span>
              </div>
              <span className="text-lg font-bold text-rose-600">{formatCurrency(totalExpenses)}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <ShoppingCart className="h-5 w-5 text-orange-600" />
                <span className="text-sm font-medium text-gray-700">Inventory Value</span>
              </div>
              <span className="text-lg font-bold text-orange-600">{formatCurrency(totalInventoryValue)}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Net Profit/Loss</span>
              </div>
              <span className={`text-lg font-bold ${(dashboard.overview?.grossProfit || 0) >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {formatCurrency(dashboard.overview?.grossProfit || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-violet-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-violet-600" />
                <span className="text-sm font-medium text-gray-700">Low Stock Items</span>
              </div>
              <span className={`text-lg font-bold ${lowStockItems.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {lowStockItems.length} items
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Overview */}
      {dashboard.today && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm">Today's Eggs</p>
                <p className="text-3xl font-bold mt-1">{formatNumber(dashboard.today.eggsProduced || 0)}</p>
              </div>
              <Egg className="h-12 w-12 text-emerald-200 opacity-50" />
            </div> 
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Today's Revenue</p>
                <p className="text-3xl font-bold mt-1">{formatCurrency(dashboard.today.revenue || 0)}</p>
              </div>
              <DollarSign className="h-12 w-12 text-blue-200 opacity-50" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-violet-500 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-violet-100 text-sm">Today's Profit</p>
                <p className="text-3xl font-bold mt-1">{formatCurrency(dashboard.today.profit || 0)}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-violet-200 opacity-50" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}