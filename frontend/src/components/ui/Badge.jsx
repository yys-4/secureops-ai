const SEVERITY_CLASSES = {
  CRITICAL: 'badge-critical',
  HIGH:     'badge-high',
  MEDIUM:   'badge-medium',
  LOW:      'badge-low',
  OK:       'badge-ok',
  PASS:     'badge-ok',
  FAIL:     'badge-critical',
  WARN:     'badge-medium',
}

const SEVERITY_DOTS = {
  CRITICAL: 'bg-red-400',
  HIGH:     'bg-orange-400',
  MEDIUM:   'bg-yellow-400',
  LOW:      'bg-green-400',
  OK:       'bg-emerald-400',
  PASS:     'bg-emerald-400',
  FAIL:     'bg-red-400',
  WARN:     'bg-yellow-400',
}

/**
 * Severity / status badge component.
 * @param {string} severity - e.g. 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'OK' | 'FAIL'
 * @param {boolean} dot - show a colored dot indicator
 */
export default function Badge({ severity = 'LOW', dot = true, children }) {
  const key = (severity || '').toUpperCase()
  const cls = SEVERITY_CLASSES[key] || 'badge bg-slate-700 text-slate-300 border border-slate-600'
  const dotCls = SEVERITY_DOTS[key] || 'bg-slate-400'

  return (
    <span className={cls}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotCls}`} />}
      {children || key}
    </span>
  )
}
