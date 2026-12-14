import { useEffect, useState } from 'react'
import { Activity, ArrowLeft, CalendarDays, Clock3, MessageSquare, Paperclip, Send, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { Avatar, Badge } from '../components/ui/Badge'
import { addTicketComment, getTicketById, updateTicketAssignment, updateTicketStatus } from '../services/ticketService'
import { useAppFeedback } from '../components/ui/AppFeedback'
import { useAuth } from '../context/AuthContext'
import { dashboardPathByRole } from '../data/demoAccounts'
import { getAvailableAgents } from '../services/userService'
import { DEMO_MODE } from '../services/runtimeConfig'

function formatDate(value) {
  return new Date(value).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function ticketListPath(role) {
  if (role === 'admin') return '/tickets'
  if (role === 'agent') return '/tickets/assigned'
  return '/tickets/mine'
}

export default function TicketDetailPage() {
  const { ticketId } = useParams()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [agents, setAgents] = useState([])
  const { notify } = useAppFeedback()
  const { user } = useAuth()

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setTicket(null)
    getTicketById(ticketId, { user }).then((value) => {
      if (active) setTicket(value)
    }).catch(() => {
      if (active) setError('We couldn’t load this ticket. Please try again.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [ticketId, user])

  useEffect(() => {
    if (user.role !== 'admin') return undefined
    let active = true
    getAvailableAgents().then((items) => {
      if (active) setAgents(items)
    }).catch(() => {
      if (active) setError('Could not load active support agents.')
    })
    return () => { active = false }
  }, [user.role])

  async function addComment(event) {
    event.preventDefault()
    if (comment.trim().length < 2) return setError('Write a comment before posting.')
    setSaving(true)
    try {
      const updated = await addTicketComment(ticket.id, comment, { user })
      setTicket(updated)
      setComment('')
      setError('')
      notify('Your comment was added.')
    } catch (commentError) {
      setError(commentError.message || 'Your comment could not be posted. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(status) {
    setSaving(true)
    try {
      const updated = await updateTicketStatus(ticket.id, status, { user })
      setTicket(updated)
      setError('')
      notify(`${ticket.id} moved to ${status}.`)
    } catch (statusError) {
      setError(statusError.message || 'The ticket status could not be updated.')
    } finally {
      setSaving(false)
    }
  }

  async function changeAssignee(assignee) {
    setSaving(true)
    try {
      const updated = await updateTicketAssignment(ticket.id, assignee, { user })
      setTicket(updated)
      setError('')
      const selectedAgent = agents.find((agent) => agent.id === assignee || agent.name === assignee)
      notify(`${ticket.id} assigned to ${assignee === 'Unassigned' ? 'no one' : selectedAgent?.name || assignee}.`)
    } catch (assignmentError) {
      setError(assignmentError.message || 'The ticket could not be assigned.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">Loading ticket…</div>
  if (error && !ticket) return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">{error}</div>
  if (!ticket) return <div className="rounded-xl border border-slate-200 bg-white p-12 text-center"><h2 className="font-semibold text-slate-800">Ticket not found or access is restricted</h2><p className="mt-1 text-xs text-slate-500">This ticket may have been removed or may not be available to your role.</p><Button to={ticketListPath(user.role)} variant="secondary" className="mt-4">Back to tickets</Button></div>

  const canUpdateStatus = user.role === 'admin' || user.role === 'agent'
  const canAssign = user.role === 'admin'
  const avatarInitials = (name) => name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  return <div>
    <Link to={ticketListPath(user.role)} className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-accent"><ArrowLeft size={14} /> Back to tickets</Link>
    <PageHeader eyebrow={`Ticket ${ticket.id}`} title={ticket.title} description={`Created by ${ticket.requester} · ${ticket.category}`} action={canUpdateStatus && <label className="flex items-center gap-2 text-[10px] font-semibold text-slate-500"><span className="hidden sm:inline">Update status</span><select aria-label="Update ticket status" disabled={saving} value={ticket.status} onChange={(event) => changeStatus(event.target.value)} className="form-input w-auto min-w-[132px] py-2 text-xs"><option>Open</option><option>In Progress</option><option>Resolved</option></select></label>} />
    {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">{error}</p>}
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_290px]">
      <div className="space-y-5">
        <article className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><div className="mb-5 flex flex-wrap items-center gap-2"><Badge>{ticket.status}</Badge><Badge>{ticket.priority}</Badge><span className="text-[11px] text-slate-400">Opened {formatDate(ticket.createdAt)}</span></div><p className="whitespace-pre-line text-sm leading-7 text-slate-600">{ticket.description}</p><div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400"><Paperclip size={14} /> No attachments</div></article>
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
          <div className="mb-6 flex items-center justify-between"><h2 className="text-sm font-bold text-slate-800">Conversation <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">{ticket.messages.length}</span></h2><span className="text-[10px] text-slate-400">Oldest first</span></div>
          {ticket.messages.length ? <div className="mb-6 space-y-4">{ticket.messages.map((message) => <div key={message.id} className="flex gap-3"><Avatar initials={avatarInitials(message.author)} color={message.role === 'agent' ? 'bg-indigo-100 text-indigo-700' : message.role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'} /><div className={`flex-1 rounded-xl p-4 ${message.role === 'agent' ? 'bg-blue-50/70' : 'bg-slate-50'}`}><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-slate-800">{message.author}</span><span className="rounded bg-white/80 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">{message.role === 'agent' ? 'Support agent' : message.role === 'admin' ? 'Administrator' : 'Requester'}</span><span className="text-[10px] text-slate-400">{formatDate(message.time || message.createdAt)}</span></div><p className="mt-2 whitespace-pre-line text-xs leading-5 text-slate-600">{message.body}</p></div></div>)}</div> : <div className="mb-6 rounded-lg bg-slate-50 px-4 py-5 text-center text-xs text-slate-400">No replies yet. Add a comment to start the conversation.</div>}
          <form onSubmit={addComment} className="border-t border-slate-100 pt-5"><label htmlFor="comment" className="mb-2 block text-xs font-semibold text-slate-700">{user.role === 'agent' ? 'Add an investigation note or reply' : 'Add a comment'}</label><textarea id="comment" value={comment} onChange={(event) => setComment(event.target.value)} rows="3" placeholder={user.role === 'agent' ? 'Share what you investigated or ask the requester for details...' : 'Write a message to your support team...'} className="form-input resize-y py-3 leading-5" /><div className="mt-3 flex justify-end"><Button type="submit" disabled={saving}><Send size={14} /> {saving ? 'Posting…' : 'Send reply'}</Button></div></form>
        </section>
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><div className="mb-4 flex items-center gap-2"><Activity size={15} className="text-accent" /><h2 className="text-sm font-bold text-slate-800">Activity history</h2></div><ol className="space-y-4 border-l border-slate-200 pl-4">{[...ticket.activity].reverse().map((entry) => <li key={entry.id} className="relative"><span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-accent shadow-[0_0_0_1px_#dbe3f0]" /><p className="text-xs font-medium text-slate-700">{entry.label}</p><p className="mt-1 text-[10px] text-slate-400">{formatDate(entry.time)}</p></li>)}</ol></section>
      </div>
      <aside className="h-fit rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"><h3 className="text-sm font-bold text-slate-800">Ticket properties</h3><div className="mt-5 space-y-5">
        <Property icon={UserRound} label="Created by"><div className="flex items-center gap-2"><Avatar initials={ticket.initials} color={ticket.color} size="sm" /><span className="text-xs font-medium text-slate-700">{ticket.requester}</span></div></Property>
        <Property icon={UserRound} label="Assigned agent">{canAssign
          ? <select aria-label="Assign ticket to an agent" disabled={saving} value={agents.find((agent) => agent.email === ticket.assigneeEmail)?.id || ticket.assignee} onChange={(event) => {
            const selectedAgent = agents.find((agent) => agent.id === event.target.value)
            changeAssignee(DEMO_MODE ? selectedAgent?.name || event.target.value : event.target.value)
          }} className="form-input py-2 text-xs"><option value="Unassigned">Unassigned</option>{agents.map((agent) => <option key={agent.email} value={agent.id}>{agent.name}</option>)}</select>
          : <div className="flex items-center gap-2"><Avatar initials={avatarInitials(ticket.assignee)} color="bg-indigo-100 text-indigo-700" size="sm" /><span className="text-xs font-medium text-slate-700">{ticket.assignee}</span></div>}</Property>
        <Property icon={Clock3} label="Status"><Badge>{ticket.status}</Badge></Property>
        <Property icon={CalendarDays} label="Created"><span className="text-xs text-slate-700">{new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span></Property>
        <Property icon={MessageSquare} label="Category"><span className="text-xs text-slate-700">{ticket.category}</span></Property>
      </div><div className="mt-6 border-t border-slate-100 pt-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Your access</p><p className="mt-1 text-xs font-medium text-slate-700">{user.roleLabel}</p></div>{user.role === 'admin' && <Link to={dashboardPathByRole.admin} className="mt-4 inline-flex text-[11px] font-semibold text-accent hover:underline">Admin overview</Link>}</aside>
    </div>
  </div>
}

function Property({ icon: Icon, label, children }) {
  return <div><p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400"><Icon size={12} />{label}</p>{children}</div>
}
