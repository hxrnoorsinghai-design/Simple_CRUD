// components/StatCard.jsx — Reusable metric card for the dashboard
//
// Props:
//   title   : string  — label above the number
//   value   : string  — formatted value to display
//   subtitle: string  — optional smaller text below value
//   color   : 'indigo' | 'green' | 'red' | 'gray'
//   icon    : string  — emoji or icon character

export default function StatCard({ title, value, subtitle, color = 'indigo', icon }) {
  // Color map to Tailwind classes
  const colors = {
    indigo : 'from-brand-500/20 to-violet-500/20 border-brand-500/30  text-brand-400',
    green  : 'from-emerald-500/20 to-teal-500/20  border-emerald-500/30 text-emerald-400',
    red    : 'from-red-500/20    to-rose-500/20   border-red-500/30    text-red-400',
    gray   : 'from-gray-500/20   to-slate-500/20  border-gray-500/30   text-gray-400',
  }
  const iconBg = colors[color] || colors.indigo

  return (
    <div className="card flex items-start gap-4 hover:border-surface-500/60 transition-all duration-300 group">
      {/* Icon bubble */}
      {icon && (
        <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${iconBg} border flex items-center justify-center text-xl`}>
          {icon}
        </div>
      )}

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="mt-1 text-2xl font-bold text-white tracking-tight truncate">
          {value ?? '—'}
        </p>
        {subtitle && (
          <p className="mt-0.5 text-xs text-gray-600">{subtitle}</p>
        )}
      </div>
    </div>
  )
}
