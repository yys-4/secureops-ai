import { useState, useEffect } from 'react'
import { FileBarChart2, RefreshCw, TrendingUp } from 'lucide-react'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import api from '../services/api'

export default function Reports() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchReport = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/reports')
      setReport(res.data.data)
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchReport() }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileBarChart2 className="w-5 h-5 text-cyan-400" />
          <h1 className="text-xl font-bold text-slate-100">Reports & Analytics</h1>
        </div>
        <button onClick={fetchReport} className="btn-ghost flex items-center gap-2 text-xs">
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>
      <p className="text-sm text-slate-500">7-day summary of security events and compliance posture.</p>

      {loading && <div className="py-16 flex justify-center"><Spinner label="Generating report..." /></div>}

      {error && (
        <Card>
          <p className="text-sm text-red-400">⚠ {error}</p>
          <p className="text-xs text-slate-600 mt-1">
            Backend may not be running or MySQL is not connected yet.
            Start with <code className="font-mono">npm run dev:backend</code>.
          </p>
        </Card>
      )}

      {!loading && !error && report && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Event breakdown */}
          <Card title="Events by Severity" action={<TrendingUp className="w-4 h-4 text-slate-600" />}>
            {report.events?.by_severity?.length > 0 ? (
              <ul className="space-y-2">
                {report.events.by_severity.map((row) => (
                  <li key={row.severity} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-mono">{row.severity}</span>
                    <span className="font-bold text-slate-100">{row.count}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">No events recorded in this period.</p>
            )}
          </Card>

          {/* Compliance breakdown */}
          <Card title="Compliance by Framework">
            {report.compliance?.by_framework?.length > 0 ? (
              <ul className="space-y-2">
                {report.compliance.by_framework.map((row) => (
                  <li key={row.framework} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-mono">{row.framework}</span>
                    <span className="font-bold text-cyan-400">
                      {row.avg_score ? `${parseFloat(row.avg_score).toFixed(1)}%` : 'N/A'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">No compliance checks in this period.</p>
            )}
          </Card>

          {/* Meta */}
          <Card className="md:col-span-2" title="Report Metadata">
            <div className="flex flex-wrap gap-6 text-xs font-mono text-slate-500">
              <span>Generated: <span className="text-slate-300">{new Date(report.generated_at).toLocaleString()}</span></span>
              <span>Period from: <span className="text-slate-300">{report.period?.from}</span></span>
              <span>Period to: <span className="text-slate-300">{report.period?.to}</span></span>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
