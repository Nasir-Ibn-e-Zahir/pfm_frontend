import { useDashboard, useProductionTrends } from '@/hooks/useDashboard'
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils'
import {
  TrendingUp,  DollarSign, Egg, Package,
  Users, AlertTriangle, Activity, ArrowUpRight, ArrowDownRight
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
} from 'recharts'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export default function Dashboard() {
  const { data: dashboard, isLoading } = useDashboard()
  const { data: trends } = useProductionTrends(30)

  if (isLoading) return <LoadingSpinner />

  if (!dashboard) return null

  const statsCards = [
    {
      title: 'Total Eggs Produced',
      value: formatNumber(dashboard.overview?.totalEggsProduced || 0),
      change: '+12.5%',
      icon: Egg,
      color: 'from-amber-400 to-amber-600',
      trend: 'up'
    },
    {
      title: 'Current Stock',
      value: formatNumber(dashboard.overview?.currentStock || 0),
      change: '-3.2%',
      icon: Package,
      color: 'from-emerald-400 to-emerald-600',
      trend: 'down'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(dashboard.overview?.totalRevenue || 0),
      change: '+18.7%',
      icon: DollarSign,
      color: 'from-blue-400 to-blue-600',
      trend: 'up'
    },
    {
      title: 'Active Birds',
      value: formatNumber(dashboard.overview?.totalBirds || 0),
      change: 'Stable',
      icon: Users,
      color: 'from-violet-400 to-violet-600',
      trend: 'stable'
    },
    {
      title: 'Mortality Rate',
      value: formatPercentage(dashboard.mortality?.mortalityRate || 0),
      change: '-0.5%',
      icon: AlertTriangle,
      color: 'from-red-400 to-red-600',
      trend: 'down'
    },
    {
      title: 'Avg FCR',
      value: `${dashboard.production?.averageFCR || 0}g`,
      change: '+5g',
      icon: Activity,
      color: 'from-cyan-400 to-cyan-600',
      trend: 'up'
    },
  ]

  const revenueData = [
    { name: 'Paid', value: dashboard.overview?.totalPaid || 0 },
    { name: 'Receivable', value: dashboard.overview?.totalReceivable || 0 },
  ]

  const expenseData = dashboard.expenses?.byCategory ? 
    Object.entries(dashboard.expenses.byCategory).map(([name, value]) => ({ name, value })) : []

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-display">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's your farm overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <div key={index} className="stat-card card-hover">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <div className="flex items-center mt-2">
                  {stat.trend === 'up' && <ArrowUpRight className="h-4 w-4 text-emerald-500 mr-1" />}
                  {stat.trend === 'down' && <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />}
                  <span className={`text-sm font-medium ${
                    stat.trend === 'up' ? 'text-emerald-600' : 
                    stat.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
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
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  fontSize: '12px'
                }}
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
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                formatter={(value) => formatCurrency(value)}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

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

        {/* Expense Breakdown */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={expenseData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                formatter={(value) => formatCurrency(value)}
              />
              <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]}>
                {expenseData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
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