import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDownUp, ChevronLeft, ChevronRight, MoreHorizontal, MessageSquare, Paperclip } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Avatar, Badge } from '../ui/Badge'
import { getAvailableAgents } from '../../services/userService'

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TicketTable({ rows, page, setPage, pageSize = 6, compact = false, allowAssignment = false, onAssign }) {
  const [agents, setAgents] = useState([])
  const [agentLoadError, setAgentLoadError] = useState('')
  const reduceMotion = useReducedMotion()
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const visible = rows.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    if (!allowAssignment) return undefined
    let active = true
    getAvailableAgents().then((items) => {
      if (active) {
        setAgents(items)
        setAgentLoadError('')
      }
    }).catch((error) => {
      if (active) setAgentLoadError(error.response?.data?.message || 'Could not load active support agents.')
    })
    return () => { active = false }
  }, [allowAssignment])

  function currentAssignee(ticket) {
    return agents.find((agent) => agent.email === ticket.assigneeEmail)?.id || ticket.assignee
  }

  return (
    <>
    {allowAssignment && agentLoadError && <p role="alert" className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{agentLoadError}</p>}
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[790px] border-collapse text-left">
          <thead><tr className="border-b border-slate-100 bg-slate-50/70">
            <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">Ticket <ArrowDownUp className="ml-1 inline" size={11} /></th>
            <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">Status</th>
            <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">Priority</th>
            {!compact && <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">{allowAssignment ? 'Assigned agent' : 'Assignee'}</th>}
            <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">Created</th>
            <th className="w-10 px-3 py-3.5" />
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            <AnimatePresence initial={false}>
            {visible.map((ticket, index) => <motion.tr key={ticket.id} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -3 }} transition={{ duration: reduceMotion ? 0 : 0.18, delay: reduceMotion ? 0 : Math.min(index * 0.025, 0.12) }} className="group transition-colors hover:bg-slate-50/70">
              <td className="px-5 py-4">
                <Link to={`/tickets/${ticket.id}`} className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-slate-400">{ticket.id}</span>
                  <span className="block max-w-[320px] truncate text-[13px] font-semibold text-slate-800 transition group-hover:text-accent">{ticket.title}</span>
                  <span className="mt-1 block text-[11px] text-slate-400">{ticket.category}</span>
                </Link>
              </td>
              <td className="px-4 py-4"><Badge>{ticket.status}</Badge></td>
              <td className="px-4 py-4"><Badge>{ticket.priority}</Badge></td>
              {!compact && <td className="px-4 py-4">{allowAssignment
                ? <select aria-label={`Assign ${ticket.id}`} value={currentAssignee(ticket)} onChange={(event) => onAssign(ticket.id, event.target.value)} className="form-input min-w-[150px] py-2 text-[11px]"><option value="Unassigned">Unassigned</option>{agents.map((agent) => <option key={agent.email} value={agent.id}>{agent.name}</option>)}</select>
                : <div className="flex items-center gap-2.5"><Avatar initials={ticket.assignee.split(' ').map((part) => part[0]).join('').slice(0, 2)} color="bg-slate-100 text-slate-600" size="sm" /><span className="text-xs font-medium text-slate-600">{ticket.assignee}</span></div>}</td>}
              <td className="px-4 py-4"><span className="text-xs text-slate-500">{formatDate(ticket.createdAt)}</span></td>
              <td className="px-3 py-4"><button className="rounded p-1 text-slate-400 opacity-0 transition hover:bg-slate-100 group-hover:opacity-100" aria-label={`More options for ${ticket.id}`}><MoreHorizontal size={17} /></button></td>
            </motion.tr>)}
            </AnimatePresence>
            {visible.length === 0 && <tr><td colSpan={compact ? 5 : 6} className="px-5 py-14 text-center"><div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400"><MessageSquare size={18} /></div><p className="text-sm font-semibold text-slate-700">No tickets found</p><p className="mt-1 text-xs text-slate-400">Try adjusting your search or filters.</p></td></tr>}
          </tbody>
        </table>
      </div>
      {!compact && <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
        <p className="text-[11px] text-slate-500">Showing <span className="font-semibold text-slate-700">{rows.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, rows.length)}</span> of <span className="font-semibold text-slate-700">{rows.length}</span> tickets</p>
        <div className="flex items-center gap-1">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={15} /></button>
          <span className="px-2 text-[11px] font-medium text-slate-500">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40" aria-label="Next page"><ChevronRight size={15} /></button>
        </div>
      </div>}
    </div>
    </>
  )
}
