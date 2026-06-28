import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Egg, ShoppingCart, Users, Package,
  DollarSign, FileText, Settings, Menu, X, ChevronRight,
  Bell, Home, TrendingUp, Activity, Bird, Pill
} from 'lucide-react'
import { cn, formatDate, formatNumber } from '@/lib/utils'
import { useDashboard, useTodayStats } from '@/hooks/useDashboard'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { name: 'Production', href: '/production', icon: Egg, color: 'text-amber-500', bg: 'bg-amber-50' },
  { name: 'Sales', href: '/sales', icon: ShoppingCart, color: 'text-blue-500', bg: 'bg-blue-50' },
  { name: 'Customers', href: '/customers', icon: Users, color: 'text-violet-500', bg: 'bg-violet-50' },
  // { name: 'Flocks', href: '/flocks', icon: Bird, color: 'text-teal-500', bg: 'bg-teal-50' },
  { name: 'Inventory', href: '/inventory', icon: Package, color: 'text-orange-500', bg: 'bg-orange-50' },
  { name: 'Medicines', href: '/medicines', icon: Pill, color: 'text-cyan-500', bg: 'bg-cyan-50' },
  { name: 'Expenses', href: '/expenses', icon: DollarSign, color: 'text-rose-500', bg: 'bg-rose-50' },
  { name: 'Reports', href: '/reports', icon: FileText, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { name: 'Settings', href: '/settings', icon: Settings, color: 'text-gray-500', bg: 'bg-gray-50' },
]

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { data: dashboard } = useDashboard()
  const { data: todayStats } = useTodayStats()

  const topStats = [
    { name: 'Prod Rate', value: dashboard?.production?.averageProductionRate ? `${dashboard.production.averageProductionRate}%` : '--', icon: TrendingUp },
    { name: 'Birds', value: dashboard?.overview?.totalBirds ? formatNumber(dashboard.overview.totalBirds) : '--', icon: Activity },
    { name: 'Today Eggs', value: dashboard?.today?.eggsProduced ? formatNumber(dashboard.today.eggsProduced) : '--', icon: Egg },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r shadow-xl transition-transform duration-300 overflow-y-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center h-16 px-6 border-b">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center"><Home className="h-5 w-5 text-white" /></div>
            <h1 className="text-lg font-bold text-gray-900">PFM Pro</h1>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden ml-auto"><X className="h-5 w-5" /></button>
        </div>
        
        <nav className="p-3 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <Link key={item.name} to={item.href} onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                <item.icon className={`h-5 w-5 mr-3 ${item.color}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white">
          <div className="flex items-center space-x-3 px-3 py-2">
            <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-emerald-600">FM</span>
            </div>
            <span className="text-sm font-medium text-gray-700">Farm Manager</span>
          </div>
        </div>
      </aside>

      <div className="lg:ml-64">
        <header className="sticky top-0 z-30 bg-white border-b">
          <div className="flex items-center justify-between h-16 px-6">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden"><Menu className="h-5 w-5" /></button>
            <span className="text-sm text-gray-500 hidden sm:block">{formatDate(new Date())}</span>
            
            <div className="flex items-center space-x-6">
              {topStats.map((stat) => (
                <div key={stat.name} className="hidden lg:flex items-center space-x-2">
                  <stat.icon className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">{stat.name}</p>
                    <p className="text-sm font-semibold">{stat.value}</p>
                  </div>
                </div>
              ))}
              <Bell className="h-5 w-5 text-gray-400" />
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">FM</span>
              </div>
            </div>
          </div>
        </header>
        
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}