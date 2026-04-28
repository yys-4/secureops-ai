import { Bell, Search, User, Wifi, WifiOff } from 'lucide-react'

export default function Header({ connected = false, title = 'Dashboard' }) {
  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <header className="h-14 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800 flex items-center justify-between px-6">
      {/* Left: page title */}
      <div>
        <h1 className="text-sm font-semibold text-slate-100">{title}</h1>
        <p className="text-[10px] text-slate-500 font-mono">{dateStr} · {timeStr}</p>
      </div>

      {/* Right: search, socket status, bell, avatar */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search events..."
            className="pl-8 pr-4 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300
                       placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-600 w-48"
          />
        </div>

        {/* Socket status */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium border
          ${connected
            ? 'bg-green-500/10 text-green-400 border-green-500/30'
            : 'bg-red-500/10 text-red-400 border-red-500/30'
          }`}>
          {connected
            ? <><Wifi className="w-3 h-3" /> Live</>
            : <><WifiOff className="w-3 h-3" /> Offline</>
          }
        </div>

        {/* Notifications */}
        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Avatar */}
        <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-cyan-600/20 border border-cyan-600/40 text-cyan-400 hover:bg-cyan-600/30 transition-colors">
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
