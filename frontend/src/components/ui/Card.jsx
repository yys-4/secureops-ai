/**
 * Base card component.
 * @param {string} className - additional Tailwind classes
 * @param {string} title - optional card title
 * @param {React.ReactNode} action - optional action element (top-right)
 */
export default function Card({ title, action, className = '', children }) {
  return (
    <div className={`card p-5 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h2 className="section-title">{title}</h2>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
