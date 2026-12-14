import { Avatar } from '../ui/Badge'

export default function ActivityFeed({ activities }) {
  return <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card">
    <div className="mb-5 flex items-center justify-between"><h3 className="text-sm font-bold text-slate-800">Recent activity</h3><button className="text-[11px] font-semibold text-accent hover:text-blue-700">View all</button></div>
    <div className="space-y-5">
      {activities.map((item, index) => <div className="flex gap-3" key={`${item.name}-${index}`}><Avatar initials={item.initials} color={item.color} size="sm" /><div className="min-w-0 flex-1"><p className="text-[11px] leading-5 text-slate-600"><span className="font-semibold text-slate-800">{item.name}</span> {item.action} <span className="font-semibold text-slate-700">{item.subject}</span></p><p className="mt-0.5 text-[10px] text-slate-400">{item.time}</p></div></div>)}
    </div>
  </div>
}
