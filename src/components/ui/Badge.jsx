const statusStyles = {
  Open: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  'In Progress': 'bg-amber-50 text-amber-700 ring-amber-600/10',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  Critical: 'bg-rose-100 text-rose-800 ring-rose-600/15',
  Urgent: 'bg-rose-50 text-rose-700 ring-rose-600/10',
  High: 'bg-orange-50 text-orange-700 ring-orange-600/10',
  Medium: 'bg-sky-50 text-sky-700 ring-sky-600/10',
  Low: 'bg-slate-100 text-slate-600 ring-slate-500/10',
}

export function Badge({ children }) {
  return <span className={`status-badge inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusStyles[children] || 'bg-slate-100 text-slate-600 ring-slate-500/10'}`}>{children}</span>
}

export function Avatar({ initials, color = 'bg-indigo-100 text-indigo-700', size = 'md', interactive = false }) {
  return <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${interactive ? 'avatar-interactive' : ''} ${color} ${size === 'sm' ? 'h-7 w-7 text-[10px]' : size === 'lg' ? 'h-14 w-14 text-base' : 'h-9 w-9 text-xs'}`}>{initials}</span>
}
