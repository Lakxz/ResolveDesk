import { useState } from 'react'
import { ArrowLeft, ArrowRight, Paperclip, Send } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { createTicket } from '../services/ticketService'
import { useAppFeedback } from '../components/ui/AppFeedback'
import { useAuth } from '../context/AuthContext'

export default function CreateTicketPage() {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { notify } = useAppFeedback()
  const { user } = useAuth()
  const backPath = user.role === 'admin' ? '/tickets' : '/tickets/mine'
  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title') || '').trim()
    const description = String(data.get('description') || '').trim()
    if (title.length < 5) return setError('Add a title of at least 5 characters.')
    if (description.length < 15) return setError('Please describe the issue in at least 15 characters.')
    setError('')
    setSubmitting(true)
    try {
      const ticket = await createTicket({ title, description, category: data.get('category'), priority: data.get('priority') }, { user })
      notify(`Ticket ${ticket.id} created successfully.`)
      navigate(`/tickets/${ticket.id}`)
    } catch (createError) {
      setError(createError.response?.data?.message || createError.message || 'Your ticket could not be created. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  return <div>
    <Link to={backPath} className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-accent"><ArrowLeft size={14} /> Back to tickets</Link>
    <PageHeader eyebrow="Support request" title="Create a new ticket" description="Tell us what’s going on and we’ll get the right person on it." />
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_290px]">
      <form onSubmit={submit} noValidate className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-7">
        <h2 className="mb-1 text-sm font-bold text-slate-800">Ticket details</h2><p className="mb-6 text-xs text-slate-400">Fields marked with * are required.</p>
        <div className="space-y-5">
          <Field label="Subject *"><input required name="title" placeholder="Briefly describe your issue" className="form-input" /></Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Category *"><select name="category" required className="form-input"><option>Hardware</option><option>Software</option><option>Network</option><option>Account Access</option><option>Other</option></select></Field>
            <Field label="Priority"><select name="priority" className="form-input"><option>Medium</option><option>Low</option><option>High</option><option>Critical</option></select></Field>
          </div>
          <Field label="Description *"><textarea required name="description" rows="6" placeholder="Include any details that might help us resolve this faster..." className="form-input resize-y py-3 leading-6" /><span className="mt-1.5 block text-[10px] text-slate-400">Please include steps to reproduce, error messages, or anything else that might help.</span></Field>
          <Field label="Attachments"><button type="button" className="flex h-11 w-full items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3.5 text-xs text-slate-500 transition hover:border-accent hover:bg-blue-50/40"><Paperclip size={15} /> Attach a file <span className="ml-auto text-[10px] text-slate-400">PNG, JPG, PDF up to 10 MB</span></button></Field>
        </div>
        {error && <p role="alert" className="mt-5 rounded-lg bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">{error}</p>}
        <div className="mt-7 flex justify-end gap-2 border-t border-slate-100 pt-5"><Button to={backPath} variant="secondary">Cancel</Button><Button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit ticket'} <Send size={14} /></Button></div>
      </form>
      <aside className="space-y-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"><h3 className="text-sm font-bold text-slate-800">What happens next?</h3><div className="mt-5 space-y-4">{[['01', 'We’ll review your request', 'Your ticket is routed to the right team.'], ['02', 'An expert picks it up', 'You’ll get updates as we work on it.'], ['03', 'Get back to what matters', 'We’ll confirm once everything is resolved.']].map(([n, title, copy]) => <div key={n} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-bold text-accent">{n}</span><div><p className="text-xs font-semibold text-slate-700">{title}</p><p className="mt-1 text-[10px] leading-4 text-slate-400">{copy}</p></div></div>)}</div></div>
        <div className="rounded-xl bg-blue-50 p-5"><h3 className="text-xs font-bold text-slate-800">Need immediate help?</h3><p className="mt-1.5 text-[11px] leading-5 text-slate-500">For urgent issues affecting your whole team, reach out to IT on Slack.</p><a href="#slack" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-accent">Contact IT support <ArrowRight size={12} /></a></div>
      </aside>
    </div>
  </div>
}

function Field({ label, children }) {
  return <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">{label}</span>{children}</label>
}
