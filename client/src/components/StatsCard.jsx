export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'violet',
  onClick,
  isLoading = false,
}) {
  const accentStyles = {
    violet: 'from-violet-500/20 to-blue-500/20 text-violet-300 border-violet-500/25',
    amber: 'from-amber-500/20 to-orange-500/10 text-amber-300 border-amber-500/25',
    blue: 'from-blue-500/20 to-indigo-500/10 text-blue-300 border-blue-500/25',
    emerald:
      'from-emerald-500/20 to-teal-500/10 text-emerald-300 border-emerald-500/25',
  };

  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group w-full text-left rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-900 ${
        onClick ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-zinc-400">{title}</p>
          <div className="mt-2 flex items-baseline gap-2">
            {isLoading ? (
              <div className="h-8 w-14 animate-pulse rounded-lg bg-zinc-800" />
            ) : (
              <span className="text-3xl font-semibold tracking-tight text-zinc-100">
                {value}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-1.5 text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">
              {subtitle}
            </p>
          )}
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${
              accentStyles[accent] || accentStyles.violet
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Component>
  );
}
