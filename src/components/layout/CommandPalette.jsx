import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUp, Command, Search, CornerDownLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { dashboardPathByRole } from '../../data/demoAccounts'

const commandsByRole = {
  admin: [
    { label: 'Overview dashboard', detail: 'Workspace', to: dashboardPathByRole.admin, keywords: 'home dashboard admin' },
    { label: 'All tickets', detail: 'Support', to: '/tickets', keywords: 'ticket requests board' },
    { label: 'Assign tickets', detail: 'Support', to: '/tickets/assign', keywords: 'assign agent workload' },
    { label: 'Create a ticket', detail: 'Action', to: '/tickets/new', keywords: 'new request' },
    { label: 'Agent management', detail: 'People', to: '/agents', keywords: 'team agent' },
    { label: 'User management', detail: 'People', to: '/users', keywords: 'people users' },
    { label: 'Analytics and reports', detail: 'Insights', to: '/analytics', keywords: 'charts report performance' },
    { label: 'Settings', detail: 'Account', to: '/profile', keywords: 'settings profile' },
  ],
  agent: [
    { label: 'Overview dashboard', detail: 'Workspace', to: dashboardPathByRole.agent, keywords: 'home dashboard agent' },
    { label: 'Assigned tickets', detail: 'Support', to: '/tickets/assigned', keywords: 'ticket queue assigned' },
    { label: 'My profile', detail: 'Account', to: '/profile', keywords: 'settings profile' },
  ],
  user: [
    { label: 'Overview dashboard', detail: 'Workspace', to: dashboardPathByRole.user, keywords: 'home dashboard' },
    { label: 'Create a ticket', detail: 'Action', to: '/tickets/new', keywords: 'new request' },
    { label: 'My tickets', detail: 'Support', to: '/tickets/mine', keywords: 'ticket requests mine' },
    { label: 'Ticket history', detail: 'Support', to: '/tickets/history', keywords: 'resolved past tickets' },
    { label: 'My profile', detail: 'Account', to: '/profile', keywords: 'settings profile' },
  ],
}

export default function CommandPalette({ open, onClose, role = 'user' }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const commands = commandsByRole[role] || commandsByRole.user
  const results = useMemo(() => {
    const term = query.toLowerCase().trim()
    return commands.filter((item) => !term || `${item.label} ${item.detail} ${item.keywords}`.toLowerCase().includes(term))
  }, [query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      window.setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  function choose(item) {
    if (!item) return
    navigate(item.to)
    onClose()
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(index + 1, results.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      choose(results[active])
    } else if (event.key === 'Escape') {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && <motion.div className="glass-overlay fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
        <motion.div role="dialog" aria-modal="true" aria-label="Command palette" initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.99 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="glass-panel w-full max-w-[560px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex h-14 items-center gap-3 border-b border-slate-100 px-5"><Search size={17} className="text-slate-400" /><input ref={inputRef} value={query} onChange={(event) => { setQuery(event.target.value); setActive(0) }} onKeyDown={handleKeyDown} placeholder="Search pages, tickets, and actions..." className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" /><kbd className="rounded border border-slate-200 px-1.5 py-1 text-[10px] text-slate-400">ESC</kbd></div>
          <div className="p-2">
            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">{query ? 'Search results' : 'Quick navigation'}</p>
            {results.length ? results.map((item, index) => <button key={item.to} onMouseEnter={() => setActive(index)} onClick={() => choose(item)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${active === index ? 'bg-blue-50 text-accent' : 'text-slate-700 hover:bg-slate-50'}`}><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${active === index ? 'bg-white text-accent shadow-sm' : 'bg-slate-100 text-slate-500'}`}><Command size={15} /></span><span className="flex-1 text-xs font-semibold">{item.label}</span><span className="text-[10px] text-slate-400">{item.detail}</span></button>) : <div className="px-3 py-9 text-center"><p className="text-sm font-semibold text-slate-700">No results found</p><p className="mt-1 text-xs text-slate-400">Try searching for a page or action.</p></div>}
          </div>
          <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50/80 px-5 py-3 text-[10px] text-slate-400"><span className="flex items-center gap-1"><ArrowUp size={11} /><ArrowDown size={11} /> Navigate</span><span className="flex items-center gap-1"><CornerDownLeft size={11} /> Open</span><span className="ml-auto">ResolveDesk command menu</span></div>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  )
}
