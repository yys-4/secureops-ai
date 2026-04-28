import { useState } from 'react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import { CheckSquare, Play, Shield } from 'lucide-react'
import api from '../services/api'

const FRAMEWORKS = [
  { id: 'IEC-62443', name: 'IEC 62443',  desc: 'Industrial Automation & Control Systems Security' },
  { id: 'NIST-CSF',  name: 'NIST CSF',   desc: 'Cybersecurity Framework for Critical Infrastructure' },
  { id: 'ISA-99',    name: 'ISA/IEC 99', desc: 'Industrial Automation Security Standard' },
  { id: 'ICS-CERT',  name: 'ICS-CERT',   desc: 'ICS CERT Security Advisories Compliance' },
]

export default function ComplianceChecker() {
  const [selected, setSelected] = useState(null)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const runCheck = async () => {
    if (!selected) return
    try {
      setRunning(true)
      setError(null)
      setResult(null)
      const res = await api.post('/compliance/check', { framework: selected, scope: 'full' })
      setResult(res.data.data)
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message)
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <CheckSquare className="w-5 h-5 text-cyan-400" />
        <h1 className="text-xl font-bold text-slate-100">Compliance Checker</h1>
      </div>
      <p className="text-sm text-slate-500">Select a regulatory framework and run an automated compliance assessment.</p>

      {/* Framework selection */}
      <Card title="Select Framework">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FRAMEWORKS.map((fw) => (
            <button
              key={fw.id}
              onClick={() => setSelected(fw.id)}
              className={`text-left p-4 rounded-lg border transition-all duration-150
                ${selected === fw.id
                  ? 'border-cyan-600/60 bg-cyan-600/10 text-slate-100'
                  : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-4 h-4 text-cyan-500 flex-shrink-0" />
                <span className="text-sm font-semibold">{fw.name}</span>
              </div>
              <p className="text-xs text-slate-500">{fw.desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={runCheck}
            disabled={!selected || running}
            className="btn-primary flex items-center gap-2"
          >
            {running ? <Spinner size="sm" label="" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Running Check...' : 'Run Compliance Check'}
          </button>
          {selected && (
            <span className="text-xs text-slate-500">Framework: <span className="text-cyan-400 font-mono">{selected}</span></span>
          )}
        </div>
      </Card>

      {/* Result */}
      {error && (
        <Card>
          <p className="text-sm text-red-400">⚠ {error}</p>
          <p className="text-xs text-slate-600 mt-1">Backend may not be running. Start it with <code className="font-mono">npm run dev:backend</code>.</p>
        </Card>
      )}

      {result && (
        <Card title="Check Result">
          <div className="flex items-center gap-3 mb-4">
            <Badge severity="OK">Accepted</Badge>
            <span className="font-mono text-xs text-slate-500">{result.id}</span>
            <span className="font-mono text-xs text-slate-500">Status: {result.status}</span>
          </div>
          <p className="text-sm text-slate-400">
            Compliance check for <span className="text-cyan-400 font-semibold">{result.framework}</span> has been queued.
            AI analysis will populate findings in Stage 4 when Azure OpenAI is configured.
          </p>
        </Card>
      )}
    </div>
  )
}
