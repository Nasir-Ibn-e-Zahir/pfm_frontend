import { Routes, Route } from 'react-router-dom'
import DashboardLayout from '@/components/layout/DashboardLayout'
import Dashboard from '@/pages/Dashboard/Dashboard'
import Production from '@/pages/Production/Production'
import Sales from '@/pages/Sales/Sales'
import Customers from '@/pages/Customers/Customers'
import Inventory from '@/pages/Inventory/Inventory'
import Expenses from '@/pages/Expenses/Expenses'
import Reports from '@/pages/Reports/Reports'
import Settings from '@/pages/Settings/Settings'

function App() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/production" element={<Production />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </DashboardLayout>
  )
}

export default App