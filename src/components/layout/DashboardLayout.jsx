import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Egg, ShoppingCart, Users, Package,
  DollarSign, FileText, Settings, Menu, X, ChevronRight,
  Bell, Home, TrendingUp, Activity
} from 'lucide-react'
import { cn, formatDate, formatNumber } from '@/lib/utils'
import { useDashboard, useTodayStats } from '@/hooks/useDashboard'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { name: 'Production', href: '/production', icon: Egg, color: 'text-amber-500', bg: 'bg-amber-50' },
  { name: 'Sales', href: '/sales', icon: ShoppingCart, color: 'text-blue-500', bg: 'bg-blue-50' },
  { name: 'Customers', href: '/customers', icon: Users, color: 'text-violet-500', bg: 'bg-violet-50' },
  { name: 'Inventory', href: '/inventory', icon: Package, color: 'text-orange-500', bg: 'bg-orange-50' },
  { name: 'Expenses', href: '/expenses', icon: DollarSign, color: 'text-rose-500', bg: 'bg-rose-50' },
  { name: 'Reports', href: '/reports', icon: FileText, color: 'text-cyan-500', bg: 'bg-cyan-50' },
  { name: 'Settings', href: '/settings', icon: Settings, color: 'text-gray-500', bg: 'bg-gray-50' },
]

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { data: dashboard } = useDashboard()
  const { data: todayStats } = useTodayStats()

  const topStats = [
    { 
      name: 'Production Rate', 
      value: dashboard?.production?.averageProductionRate ? `${dashboard.production.averageProductionRate}%` : '--', 
      change: dashboard?.production?.trend?.length > 0 ? 'Active' : '--', 
      icon: TrendingUp 
    },
    { 
      name: 'Active Birds', 
      value: dashboard?.overview?.totalBirds ? formatNumber(dashboard.overview.totalBirds) : '--', 
      change: dashboard?.mortality?.mortalityRate ? `${dashboard.mortality.mortalityRate}% mortality` : '--', 
      icon: Activity 
    },
    { 
      name: 'Today\'s Eggs', 
      value: todayStats?.totalEggs ? formatNumber(todayStats.totalEggs) : (dashboard?.today?.eggsProduced ? formatNumber(dashboard.today.eggsProduced) : '--'), 
      change: todayStats?.productionChangePercent ? `${todayStats.productionChangePercent > 0 ? '+' : ''}${todayStats.productionChangePercent}%` : '--', 
      icon: Egg 
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50/30">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={cn(
        'fixed top-0 left-0 z-50 h-full w-72 bg-white border-r border-gray-200 shadow-xl transition-transform duration-300 ease-in-out',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <Home className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent">Hassan & Sons</h1>
              <p className="text-[10px] text-gray-400 font-medium -mt-1">Management System</p>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group',
                  isActive ? 'bg-emerald-50 text-emerald-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <div className={cn('p-2 rounded-lg transition-colors', isActive ? item.bg : 'group-hover:bg-gray-100')}>
                  <item.icon className={cn('h-5 w-5', item.color)} />
                </div>
                <span className="ml-3 flex-1">{item.name}</span>
                {isActive && <ChevronRight className="h-4 w-4 text-emerald-500" />}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow">
                <span className="text-sm font-bold text-emerald-600">FM</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">Farm Manager</p>
                <p className="text-xs text-gray-500 truncate">adnanhassan@pfms.com</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:ml-72">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200/50">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center space-x-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700">
                <Menu className="h-6 w-6" />
              </button>
              <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500">
                <span className="font-medium text-gray-700">{formatDate(new Date())}</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden lg:flex items-center space-x-6 mr-4">
                {topStats.map((stat) => (
                  <div key={stat.name} className="flex items-center space-x-2">
                    <div className="p-1.5 bg-gray-50 rounded-lg">
                      <stat.icon className="h-4 w-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{stat.name}</p>
                      <p className="text-sm font-semibold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
              </button>

              <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shadow">
                <span className="text-xs font-bold text-white">FM</span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}