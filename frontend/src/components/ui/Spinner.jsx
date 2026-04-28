/**
 * Loading spinner component.
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {string} label - accessible label text
 */
export default function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizeClass = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-4',
  }[size] || 'w-8 h-8 border-2'

  return (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-label={label}>
      <div
        className={`${sizeClass} rounded-full border-slate-700 border-t-cyan-500 animate-spin`}
      />
      {label && <p className="text-xs text-slate-500 font-mono">{label}</p>}
    </div>
  )
}
