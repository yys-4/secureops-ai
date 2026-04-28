import { useEvents } from '../hooks/useEvents'
import AlertCard from '../components/ui/AlertCard'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'
import { Activity, AlertOctagon, AlertTriangle, Info, RefreshCw } from 'lucide-react'

const SEVERITY_STATS = [
  { key: 'CRITICAL', label: 'Critical',  icon: AlertOctagon,  color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20'    },
  { key: 'HIGH',     label: 'High',      icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
  { key: 'MEDIUM',   label: 'Medium',    icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  { key: 'LOW',      label: 'Low',       icon: Info,          color: 'text-green-400',  bg: 'bg-green-500/10 border-green-500/20' },
]

export default function ThreatMonitor() {
  const { events, loading, error, refetch } = useEvents({ limit: 100 })

  const counts = SEVERITY_STATS.reduce((acc, { key }) => {
    acc[key] = events.filter(e => e.severity === key).length
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Threat Monitor
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time OT/ICS security event feed</p>
        </div>
        <button onClick={refetch} className="btn-ghost flex items-center gap-2 text-xs">
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Severity counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {SEVERITY_STATS.map(({ key, label, icon: Icon, color, bg }) => (
          <div key={key} className={`card border ${bg} p-4 flex items-center gap-3`}>
            <div className={`flex-shrink-0 w-9 h-9 rounded-lg ${bg} border flex items-center justify-center`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div>
              <p className="stat-value text-2xl">{counts[key] ?? 0}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Event feed */}
      <Card
        title="Live Event Feed"
        action={
          <span className="text-xs text-slate-500 font-mono">
            {events.length} events
          </span>
        }
      >
        {loading && (
          <div className="py-12 flex justify-center">
            <Spinner label="Loading events..." />
          </div>
        )}
        {error && (
          <div className="py-8 text-center">
            <p className="text-sm text-red-400">⚠ {error}</p>
            <p className="text-xs text-slate-600 mt-1">Backend may not be running yet.</p>
          </div>
        )}
        {!loading && !error && events.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-600">No events yet — SCADA simulator will populate this.</p>
        )}
        {!loading && !error && events.length > 0 && (
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {events.map((event) => (
              <AlertCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
