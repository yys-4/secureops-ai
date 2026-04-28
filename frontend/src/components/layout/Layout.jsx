import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import { useSocket } from '../../hooks/useSocket'

const PAGE_TITLES = {
  '/threats':    'Threat Monitor',
  '/compliance': 'Compliance Checker',
  '/reports':    'Reports & Analytics',
}

export default function Layout() {
  const location = useLocation()
  const { connected } = useSocket()

  const title = PAGE_TITLES[location.pathname] || 'SecureOps AI'

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} connected={connected} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
