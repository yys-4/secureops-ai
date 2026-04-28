import { NavLink } from 'react-router-dom'
import { Shield, Activity, CheckSquare, FileBarChart2, Radio, Cpu } from 'lucide-react'

const navItems = [
  { to: '/threats',    icon: Activity,      label: 'Threat Monitor' },
  { to: '/compliance', icon: CheckSquare,   label: 'Compliance' },
  { to: '/reports',    icon: FileBarChart2, label: 'Reports' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900/95 border-r border-slate-800 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-600/20 border border-cyan-600/40">
          <Shield className="w-5 h-5 text-cyan-400" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-slate-900" />
        </div>
        <div>
          <span className="font-bold text-sm text-slate-100">SecureOps</span>
          <span className="font-bold text-sm text-cyan-400"> AI</span>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">OT/ICS Platform</p>
        </div>
      </div>

      {/* System status banner */}
      <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2">
        <Radio className="w-3.5 h-3.5 text-green-400 animate-pulse" />
        <span className="text-xs text-green-400 font-medium">All Systems Nominal</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 mt-4 space-y-1">
        <p className="px-2 mb-2 text-[10px] font-semibold text-slate-600 uppercase tracking-widest">Navigation</p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
               ${isActive
                 ? 'bg-cyan-600/15 text-cyan-400 border border-cyan-600/30'
                 : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                {label}
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Cpu className="w-3.5 h-3.5" />
          <span className="font-mono">v1.0.0-alpha</span>
        </div>
      </div>
    </aside>
  )
}
