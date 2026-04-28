import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ThreatMonitor from './pages/ThreatMonitor'
import ComplianceChecker from './pages/ComplianceChecker'
import Reports from './pages/Reports'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/threats" replace />} />
          <Route path="threats" element={<ThreatMonitor />} />
          <Route path="compliance" element={<ComplianceChecker />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
