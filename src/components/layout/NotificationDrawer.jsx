import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bell, Check, CheckCheck, MessageSquare, ShieldAlert, Ticket, X } from 'lucide-react'

const initialNotifications = [
  { id: 1, icon: MessageSquare, color: 'bg-blue-50 text-blue-600', title: 'New comment on RD-2048', body: 'Olivia replied to “Unable to access shared drive”.', time: '8 min ago', unread: true },
  { id: 2, icon: Ticket, color: 'bg-violet-50 text-violet-600', title: 'Ticket assigned to you', body: 'VPN connection keeps dropping · RD-2045', time: '32 min ago', unread: true },
  { id: 3, icon: ShieldAlert, color: 'bg-amber-50 text-amber-600', title: 'SLA reminder', body: 'Email sync issue on mobile is due in 1 hour.', time: '1 hr ago', unread: true },
  { id: 4, icon: Check, color: 'bg-emerald-50 text-emerald-600', title: 'Ticket resolved', body: 'New monitor setup request was resolved.', time: 'Yesterday', unread: false },
]

const notificationsByRole = {
  admin: initialNotifications,
  agent: [
    { id: 2, icon: Ticket, color: 'bg-violet-50 text-violet-600', title: 'New assignment in your queue', body: 'VPN access for remote onboarding · RD-2039', time: '12 min ago', unread: true },
    { id: 1, icon: MessageSquare, color: 'bg-blue-50 text-blue-600', title: 'Requester replied', body: 'Cody added details to “Unable to access shared drive”.', time: '28 min ago', unread: true },
    { id: 4, icon: Check, color: 'bg-emerald-50 text-emerald-600', title: 'Resolution confirmed', body: 'Access to product design workspace · RD-2038', time: 'Yesterday', unread: false },
  ],
  user: [
    { id: 1, icon: MessageSquare, color: 'bg-blue-50 text-blue-600', title: 'Support team replied', body: 'Olivia replied to “Unable to access shared drive”.', time: '8 min ago', unread: true },
    { id: 4, icon: Check, color: 'bg-emerald-50 text-emerald-600', title: 'Ticket resolved', body: 'Access to product design workspace · RD-2038', time: 'Yesterday', unread: false },
  ],
}

export default function NotificationDrawer({ open, onClose, notify, onUnreadChange, role = 'user' }) {
  const [notifications, setNotifications] = useState(() => notificationsByRole[role] || notificationsByRole.user)
  const reduceMotion = useReducedMotion()
  const unread = notifications.filter((item) => item.unread).length
  useEffect(() => onUnreadChange?.(unread), [unread, onUnreadChange])
  function markAllRead() {
    setNotifications((items) => items.map((item) => ({ ...item, unread: false })))
    notify('All notifications marked as read.', 'success')
  }
  return <AnimatePresence>
    {open && <>
      <motion.button aria-label="Close notifications" onClick={onClose} className="fixed inset-0 z-[55] bg-slate-950/30" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} />
      <motion.aside role="dialog" aria-label="Notifications" initial={reduceMotion ? false : { x: 420 }} animate={{ x: 0 }} exit={reduceMotion ? undefined : { x: 420 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }} className="glass-panel fixed bottom-0 right-0 top-0 z-[60] flex w-full max-w-[400px] flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5"><div><div className="flex items-center gap-2"><h2 className="text-sm font-bold text-slate-800">Notifications</h2>{unread > 0 && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-accent">{unread} new</span>}</div><p className="mt-1 text-[10px] text-slate-400">Your latest workspace updates</p></div><button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close drawer"><X size={17} /></button></div>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recent</span><button onClick={markAllRead} disabled={!unread} className="flex items-center gap-1 text-[10px] font-semibold text-accent hover:underline disabled:text-slate-300 disabled:no-underline"><CheckCheck size={13} /> Mark all read</button></div>
        <div className="flex-1 overflow-y-auto">
          {notifications.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => setNotifications((items) => items.map((n) => n.id === item.id ? { ...n, unread: false } : n))} className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-slate-50 ${item.unread ? 'bg-blue-50/30' : ''}`}><span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.color}`}><Icon size={16} />{item.unread && <i className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-accent" />}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-800">{item.title}</span><span className="mt-1 block text-[11px] leading-5 text-slate-500">{item.body}</span><span className="mt-1.5 block text-[10px] text-slate-400">{item.time}</span></span></button>})}
          {!notifications.length && <div className="px-6 py-20 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Bell size={20} /></span><p className="mt-4 text-sm font-semibold text-slate-700">You’re all caught up</p><p className="mt-1 text-xs text-slate-400">New updates will show up here.</p></div>}
        </div>
        <div className="border-t border-slate-100 p-4"><button onClick={() => { setNotifications([]); notify('Notifications cleared.', 'info') }} className="w-full rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">Clear notifications</button></div>
      </motion.aside>
    </>}
  </AnimatePresence>
}
