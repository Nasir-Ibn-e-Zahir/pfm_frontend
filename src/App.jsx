import { Routes, Route } from 'react-router-dom'
import ErrorBoundary from '@/components/ui/ErrorBoundary'
import DashboardLayout from '@/components/layout/DashboardLayout'
import Dashboard from '@/pages/Dashboard/Dashboard'
import Production from '@/pages/Production/Production'
import Sales from '@/pages/Sales/Sales'
import Customers from '@/pages/Customers/Customers'
import CustomerLedger from '@/pages/Customers/CustomerLedger'
import Inventory from '@/pages/Inventory/Inventory'
import Expenses from '@/pages/Expenses/Expenses'
import Reports from '@/pages/Reports/Reports'
import Settings from '@/pages/Settings/Settings'
import Flocks from '@/pages/Flocks/Flocks'
import Medicines from '@/pages/Medicines/Medicines'

function App() {
  return (
    <ErrorBoundary>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/production" element={<Production />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/ledger/:id" element={<CustomerLedger />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/flocks" element={<Flocks />} />
          <Route path="/medicines" element={<Medicines />} />
        </Routes>
      </DashboardLayout>
    </ErrorBoundary>
  )
}

export default App