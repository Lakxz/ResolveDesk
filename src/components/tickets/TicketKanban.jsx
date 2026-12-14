import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, CircleDot, Clock3, GripVertical, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, Badge } from '../ui/Badge'

const columns = [
  { status: 'Open', icon: CircleDot, accent: 'bg-blue-500', tint: 'bg-blue-50 text-blue-700' },
  { status: 'In Progress', icon: Clock3, accent: 'bg-amber-500', tint: 'bg-amber-50 text-amber-700' },
  { status: 'Resolved', icon: CircleDot, accent: 'bg-emerald-500', tint: 'bg-emerald-50 text-emerald-700' },
]

export default function TicketKanban({ tickets, onMove, onCreate }) {
  const [dragging, setDragging] = useState(null)
  const [over, setOver] = useState('')
  const reduceMotion = useReducedMotion()
  function handleDrop(event, status) {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/ticket-id') || dragging
    if (id) onMove(id, status)
    setDragging(null)
    setOver('')
  }
  return (
    <div className="grid min-h-[420px] grid-cols-1 gap-4 lg:grid-cols-3">
      {columns.map(({ status, icon: Icon, accent, tint }) => {
        const items = tickets.filter((ticket) => ticket.status === status)
        const isOver = over === status
        return <section key={status} onDragOver={(event) => { event.preventDefault(); setOver(status) }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver('') }} onDrop={(event) => handleDrop(event, status)} className={`flex min-h-[300px] flex-col rounded-xl border p-3 transition-colors ${isOver ? 'border-accent bg-blue-50/60' : 'border-slate-200/80 bg-slate-100/55'}`}>
          <div className="mb-3 flex items-center justify-between px-1 py-1"><div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${accent}`} /><h2 className="text-xs font-bold text-slate-700">{status}</h2><span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 shadow-sm">{items.length}</span></div><button onClick={onCreate} title={`Create ${status.toLowerCase()} ticket`} className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-accent"><Plus size={15} /></button></div>
          <div className="flex flex-1 flex-col gap-2.5">
            <AnimatePresence initial={false}>
              {items.map((ticket) => <motion.article key={ticket.id} layout={!reduceMotion} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }} draggable onDragStartCapture={(event) => { event.dataTransfer.setData('text/ticket-id', ticket.id); event.dataTransfer.effectAllowed = 'move'; setDragging(ticket.id) }} onDragEndCapture={() => { setDragging(null); setOver('') }} className={`group rounded-lg border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,.04)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md ${dragging === ticket.id ? 'opacity-40' : ''}`}>
                <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-semibold text-slate-400">{ticket.id}</span><button aria-label={`Drag ${ticket.id}`} title="Drag to move ticket" className="cursor-grab rounded p-1 text-slate-300 opacity-0 transition hover:bg-slate-100 group-hover:opacity-100 active:cursor-grabbing"><GripVertical size={14} /></button></div>
                <Link to={`/tickets/${ticket.id}`} className="block text-xs font-semibold leading-5 text-slate-800 transition hover:text-accent">{ticket.title}</Link>
                <p className="mt-1.5 line-clamp-2 text-[10px] leading-4 text-slate-400">{ticket.category}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5"><Badge>{ticket.priority}</Badge><div className="flex items-center gap-1.5" title={`Assigned to ${ticket.assignee}`}><Avatar initials={ticket.assignee.split(' ').map((part) => part[0]).join('').slice(0, 2)} color="bg-slate-100 text-slate-600" size="sm" /><ArrowUpRight size={12} className="text-slate-300" /></div></div>
              </motion.article>)}
            </AnimatePresence>
            {items.length === 0 && <div className={`flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed px-4 py-9 text-center transition ${isOver ? 'border-accent bg-white/70' : 'border-slate-300/80'}`}><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}><Icon size={16} /></span><p className="mt-2 text-[11px] font-semibold text-slate-600">{isOver ? 'Drop ticket here' : `No ${status.toLowerCase()} tickets`}</p><p className="mt-1 text-[10px] text-slate-400">{isOver ? 'Release to update its status' : 'Drag a ticket here to update status'}</p></div>}
          </div>
        </section>
      })}
    </div>
  )
}
