import { useDashboard } from '../hooks/useDashboard';
import { formatCurrency, formatNumber } from '../lib/utils';
import {
  TrendingUp,
  DollarSign,
  Users,
  Egg,
  Package,
  AlertCircle,
  Activity,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function Dashboard() {
  const { data, isLoading, isError } = useDashboard();
  const dashboard = data?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">Failed to load dashboard</h3>
          <p className="text-gray-500">Please try again later</p>
        </div>
      </div>
    );
  }

  if (!dashboard) return null;

  const stats = [
    {
      title: 'Total Eggs Produced',
      value: formatNumber(dashboard.totalEggsProduced),
      icon: Egg,
      color: 'bg-blue-500',
    },
    {
      title: 'Current Stock',
      value: formatNumber(dashboard.currentStock),
      icon: Package,
      color: 'bg-green-500',
    },
    {
      title: 'Remaining Hens',
      value: formatNumber(dashboard.remainingHens),
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(dashboard.totalRevenue),
      icon: DollarSign,
      color: 'bg-yellow-500',
    },
    {
      title: 'Total Paid',
      value: formatCurrency(dashboard.totalPaid),
      icon: TrendingUp,
      color: 'bg-green-600',
    },
    {
      title: 'Total Receivable',
      value: formatCurrency(dashboard.totalReceivable),
      icon: AlertCircle,
      color: 'bg-red-500',
    },
  ];

  // Pie chart data
  const revenueData = [
    { name: 'Paid', value: dashboard.totalPaid },
    { name: 'Receivable', value: dashboard.totalReceivable },
  ];

  const COLORS = ['#10B981', '#EF4444'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your poultry farm</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={revenueData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {revenueData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Today's Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <Egg className="h-5 w-5 text-blue-600 mr-3" />
                <span className="text-gray-700">Eggs Produced Today</span>
              </div>
              <span className="text-xl font-bold text-blue-600">
                {formatNumber(dashboard.today?.eggsProduced || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-green-600 mr-3" />
                <span className="text-gray-700">Revenue Today</span>
              </div>
              <span className="text-xl font-bold text-green-600">
                {formatCurrency(dashboard.today?.revenue || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Production Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Eggs</span>
              <span className="font-medium">{formatNumber(dashboard.totalEggsProduced)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Crates Sold</span>
              <span className="font-medium">{formatNumber(dashboard.totalCratesSold)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Stock (eggs)</span>
              <span className="font-medium">{formatNumber(dashboard.currentStock)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Remaining Hens</span>
              <span className="font-medium">{formatNumber(dashboard.remainingHens)}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Revenue</span>
              <span className="font-medium">{formatCurrency(dashboard.totalRevenue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Paid</span>
              <span className="font-medium text-green-600">{formatCurrency(dashboard.totalPaid)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Outstanding</span>
              <span className="font-medium text-red-600">{formatCurrency(dashboard.totalReceivable)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}