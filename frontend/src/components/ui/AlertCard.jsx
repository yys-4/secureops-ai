import { AlertTriangle, AlertOctagon, Info, CheckCircle, X } from 'lucide-react'
import Badge from './Badge'
import { formatDistanceToNow } from 'date-fns'

const SEVERITY_CONFIG = {
  CRITICAL: { icon: AlertOctagon, border: 'border-l-red-500',    bg: 'hover:bg-red-500/5'   },
  HIGH:     { icon: AlertTriangle, border: 'border-l-orange-500', bg: 'hover:bg-orange-500/5' },
  MEDIUM:   { icon: AlertTriangle, border: 'border-l-yellow-500', bg: 'hover:bg-yellow-500/5' },
  LOW:      { icon: Info,          border: 'border-l-green-500',  bg: 'hover:bg-green-500/5'  },
}

/**
 * Alert card for security events.
 * @param {object} event - security event object
 * @param {function} onDismiss - optional dismiss callback
 */
export default function AlertCard({ event, onDismiss }) {
  const {
    id, event_type, severity = 'LOW', description,
    source_ip, device_id, protocol, created_at, status,
  } = event

  const cfg = SEVERITY_CONFIG[severity?.toUpperCase()] || SEVERITY_CONFIG.LOW
  const Icon = cfg.icon

  const timeAgo = created_at
    ? formatDistanceToNow(new Date(created_at), { addSuffix: true })
    : 'just now'

  return (
    <div
      className={`card-hover border-l-4 ${cfg.border} ${cfg.bg} p-4 transition-all duration-200`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex-shrink-0 mt-0.5">
            <Icon className="w-4 h-4 text-slate-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-sm font-semibold text-slate-100 font-mono">{event_type}</span>
              <Badge severity={severity} />
              {status && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 font-mono uppercase">
                  {status}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 line-clamp-2">{description}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap text-[10px] text-slate-600 font-mono">
              {source_ip && <span>SRC: {source_ip}</span>}
              {device_id && <span>DEV: {device_id}</span>}
              {protocol && <span>PROTO: {protocol}</span>}
              <span className="text-slate-700">{timeAgo}</span>
            </div>
          </div>
        </div>

        {onDismiss && (
          <button
            onClick={() => onDismiss(id)}
            className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-slate-600 hover:text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
