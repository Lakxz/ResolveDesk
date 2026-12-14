import { useEffect, useMemo, useState } from 'react'
import { Download, Filter, LayoutGrid, List, MessageSquare, Plus, Search, SlidersHorizontal, Ticket, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import AnimatedSelect from '../components/ui/AnimatedSelect'
import TicketTable from '../components/tickets/TicketTable'
import TicketKanban from '../components/tickets/TicketKanban'
import { getTickets, updateTicketAssignment, updateTicketStatus } from '../services/ticketService'
import { useAppFeedback } from '../components/ui/AppFeedback'
import { useAuth } from '../context/AuthContext'

const pageDetails = {
  all: ['All tickets', 'Manage and track every support request across your workspace.'],
  assign: ['Assign tickets', 'Route incoming support requests to the right active agent.'],
  mine: ['My tickets', 'Track the status and ownership of requests you have submitted.'],
  history: ['Ticket history', 'Review current and resolved requests from your support history.'],
  assigned: ['Assigned tickets', 'Investigate and resolve requests assigned to you.'],
}

export default function TicketListPage({ mode }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [priority, setPriority] = useState('All priorities')
  const [sort, setSort] = useState('Newest first')
  const [page, setPage] = useState(1)
  const [view, setView] = useState('list')
  const [error, setError] = useState('')
  const { notify } = useAppFeedback()
  const navigate = useNavigate()
  const { user } = useAuth()
  const reduceMotion = useReducedMotion()
  useEffect(() => {
    let active = true
    setError('')
    setLoading(true)
    getTickets({ user }).then((data) => { if (active) setTickets(data) }).catch(() => { if (active) setError('We couldn’t load tickets. Please try again.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user])
  const filtered = useMemo(() => {
    let result = [...tickets]
    if (query.trim()) {
      const term = query.toLowerCase()
      result = result.filter((ticket) => `${ticket.id} ${ticket.title} ${ticket.category} ${ticket.requester} ${ticket.assignee}`.toLowerCase().includes(term))
    }
    if (status !== 'All statuses') result = result.filter((ticket) => ticket.status === status)
    if (priority !== 'All priorities') result = result.filter((ticket) => ticket.priority === priority)
    result.sort((a, b) => sort === 'Newest first' ? new Date(b.createdAt) - new Date(a.createdAt) : new Date(a.createdAt) - new Date(b.createdAt))
    return result
  }, [tickets, mode, query, status, priority, sort])
  const [title, description] = pageDetails[mode]
  function reset() { setQuery(''); setStatus('All statuses'); setPriority('All priorities'); setPage(1) }
  async function moveTicket(id, nextStatus) {
    const current = tickets.find((ticket) => ticket.id === id)
    if (!current || current.status === nextStatus) return
    try {
      const updated = await updateTicketStatus(id, nextStatus, { user })
      setTickets((items) => items.map((ticket) => ticket.id === id ? updated : ticket))
      notify(`${id} moved to ${nextStatus}.`)
    } catch {
      notify(`Could not update ${id}. Please try again.`, 'error')
    }
  }
  async function assignTicket(id, assignee) {
    try {
      const updated = await updateTicketAssignment(id, assignee, { user })
      setTickets((items) => items.map((ticket) => ticket.id === id ? updated : ticket))
      notify(`${id} assigned to ${assignee}.`)
    } catch (assignmentError) {
      notify(assignmentError.message || `Could not assign ${id}. Please try again.`, 'error')
    }
  }
  const emptyDescription = query || status !== 'All statuses' || priority !== 'All priorities'
    ? 'No tickets match your current search and filters.'
    : mode === 'mine' || mode === 'history'
      ? 'You have not submitted any support requests yet.'
      : mode === 'assigned'
        ? 'No tickets are currently assigned to you.'
        : 'There are no tickets to display.'
  return <div>
    <PageHeader eyebrow={mode === 'assigned' ? 'Agent workspace' : mode === 'mine' || mode === 'history' ? 'My support' : 'Support management'} title={title} description={description} action={<div className="flex gap-2">{(mode === 'all' || mode === 'assign') && <Button variant="secondary" className="hidden sm:inline-flex"><Download size={15} /> Export</Button>}{(mode === 'all' || mode === 'assign') && <Button to="/tickets/new"><Plus size={16} /> New ticket</Button>}</div>} />
    <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 shadow-card">
      <label className="flex h-9 min-w-[190px] flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 focus-within:border-accent"><Search size={15} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Search tickets..." className="w-full bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400" />{query && <button onClick={() => { setQuery(''); setPage(1) }} aria-label="Clear search"><X size={14} /></button>}</label>
      <AnimatedSelect label="Filter by status" value={status} options={['All statuses', 'Open', 'In Progress', 'Resolved']} onChange={(value) => { setStatus(value); setPage(1) }} />
      <AnimatedSelect label="Filter by priority" value={priority} options={['All priorities', 'Critical', 'Urgent', 'High', 'Medium', 'Low']} onChange={(value) => { setPriority(value); setPage(1) }} />
      <AnimatedSelect label="Sort tickets" value={sort} options={['Newest first', 'Oldest first']} onChange={setSort} />
      <button onClick={reset} className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-50"><SlidersHorizontal size={14} /> Reset</button>
    </div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-slate-500"><span className="font-semibold text-slate-800">{filtered.length}</span> tickets</p><div className="flex items-center gap-3"><div className="hidden items-center gap-1 text-[11px] text-slate-400 sm:flex"><Filter size={13} /> Filters update instantly</div>{mode === 'all' && <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm"><button onClick={() => setView('list')} aria-label="List view" title="List view" className={`rounded-md p-1.5 transition ${view === 'list' ? 'bg-slate-100 text-accent' : 'text-slate-400 hover:text-slate-600'}`}><List size={15} /></button><button onClick={() => setView('board')} aria-label="Board view" title="Kanban board" className={`rounded-md p-1.5 transition ${view === 'board' ? 'bg-slate-100 text-accent' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={15} /></button></div>}</div></div>
    {error ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">{error}</div> : loading ? <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-lg bg-slate-100" />)}</div><p className="sr-only">Loading tickets…</p></div> : <AnimatePresence mode="wait" initial={false}><motion.div key={`${view}:${filtered.map((ticket) => ticket.id).join(',')}`} initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -4 }} transition={{ duration: reduceMotion ? 0 : 0.16 }}>{mode === 'all' && view === 'board' ? <TicketKanban tickets={filtered} onMove={moveTicket} onCreate={() => navigate('/tickets/new')} /> : filtered.length ? <TicketTable rows={filtered} page={page} setPage={setPage} allowAssignment={mode === 'assign'} onAssign={assignTicket} /> : <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-accent"><Ticket size={18} /></div><h2 className="text-sm font-bold text-slate-800">{mode === 'mine' || mode === 'history' ? 'No tickets yet' : 'No tickets found'}</h2><p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">{emptyDescription}</p>{(mode === 'mine' || mode === 'history') && !query && <Button to="/tickets/new" className="mt-5"><Plus size={14} /> Create new ticket</Button>}{query && <button onClick={reset} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent"><MessageSquare size={13} /> Clear filters</button>}</div>}</motion.div></AnimatePresence>}
  </div>
}
