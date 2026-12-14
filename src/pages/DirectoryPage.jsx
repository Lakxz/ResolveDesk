import { useEffect, useMemo, useState } from 'react'
import { Search, UserPlus, Users, X } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { Avatar } from '../components/ui/Badge'
import { useAppFeedback } from '../components/ui/AppFeedback'
import { getManagedPeople, updateManagedPerson } from '../services/userService'
import { DEMO_MODE } from '../services/runtimeConfig'

export default function DirectoryPage({ type }) {
  const isAgents = type === 'agents'
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('Everyone')
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { notify } = useAppFeedback()
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getManagedPeople(type).then((items) => {
      if (active) setPeople(items)
    }).catch((loadError) => {
      if (active) setError(loadError.response?.data?.message || 'Could not load accounts. Please try again.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [type])
  const filtered = useMemo(() => people.filter((person) => {
    const matchesQuery = `${person.name} ${person.email} ${person.role}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (activeFilter === 'Everyone' || (activeFilter === 'Active' ? person.active : !person.active))
  }), [people, query, activeFilter])
  const title = isAgents ? 'Agent management' : 'User management'
  async function changePerson(person, updates) {
    try {
      const updated = await updateManagedPerson(type, person, updates)
      if (!DEMO_MODE && updates.accessRole) {
        setPeople((items) => updates.accessRole === 'user'
          ? items.map((item) => item.email === person.email ? updated : item)
          : items.filter((item) => item.email !== person.email))
      } else {
        setPeople((items) => items.map((item) => item.email === person.email ? updated : item))
      }
      notify(DEMO_MODE ? 'Account changes updated in this demo view.' : 'Account changes saved.', 'success')
    } catch (updateError) {
      notify(updateError.response?.data?.message || updateError.message || 'Account changes could not be saved.', 'error')
    }
  }
  return <div>
    <PageHeader eyebrow="People" title={title} description={isAgents ? 'Manage your support team, workload, and availability.' : 'Manage the people and teams in your workspace.'} action={<Button onClick={() => notify('Invitations are not sent from this frontend demo.', 'info')}><UserPlus size={16} /> Invite {isAgents ? 'agent' : 'user'}</Button>} />
    <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <MiniStat label={isAgents ? 'Total agents' : 'Total users'} value={people.length} icon={Users} />
      <MiniStat label="Active" value={people.filter((person) => person.active).length} color="text-emerald-600" />
      <MiniStat label={isAgents ? 'Tickets assigned' : 'Requests this month'} value={people.reduce((total, person) => total + person.tickets, 0)} color="text-accent" />
    </div>
    <p className="mb-3 text-[10px] text-slate-400">{DEMO_MODE ? 'Role and account changes are local demo state.' : 'Changes are saved to the ResolveDesk API.'}</p>
    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-card">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">{['Everyone', 'Active', 'Inactive'].map((filter) => <button key={filter} onClick={() => setActiveFilter(filter)} className={`rounded-md px-3 py-1.5 text-[11px] font-semibold transition ${activeFilter === filter ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{filter}</button>)}</div>
        <label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-64"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${isAgents ? 'agents' : 'users'}...`} className="w-full bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400" />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}</label>
      </div>
      {error && <p role="alert" className="border-b border-rose-100 bg-rose-50 px-5 py-3 text-xs text-rose-700">{error}</p>}
      {loading ? <div className="p-8 text-center text-xs text-slate-400">Loading accounts…</div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-slate-100 bg-slate-50/70"><th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Name</th><th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">{isAgents ? 'Team role' : 'Access role'}</th>{!isAgents && <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Department</th>}<th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">{isAgents ? 'Tickets assigned' : 'Tickets created'}</th><th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</th><th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Account action</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{filtered.map((person) => <tr key={person.email} className="hover:bg-slate-50/70"><td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar initials={person.initials} color={person.color} /><div><p className="text-xs font-semibold text-slate-800">{person.name}</p><p className="mt-1 text-[10px] text-slate-400">{person.email}</p></div></div></td><td className="px-4 py-4">{isAgents ? <div><p className="text-xs font-medium text-slate-700">Support Agent</p><p className="mt-1 text-[10px] text-slate-400">{person.role}</p></div> : <div><select aria-label={`Role for ${person.name}`} value={person.accessRole || 'user'} onChange={(event) => changePerson(person, { accessRole: event.target.value })} className="form-input min-w-[130px] py-2 text-[11px]"><option value="user">User</option><option value="agent">Support Agent</option><option value="admin">Admin</option></select><p className="mt-1 text-[10px] text-slate-400">{person.role}</p></div>}</td>{!isAgents && <td className="px-4 py-4 text-xs text-slate-600">{person.department || '—'}</td>}<td className="px-4 py-4 text-xs font-medium text-slate-700">{person.tickets}</td><td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${person.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}><span className={`h-1.5 w-1.5 rounded-full ${person.active ? 'bg-emerald-500' : 'bg-slate-400'}`} />{person.active ? 'Active' : 'Inactive'}</span></td><td className="px-4 py-4"><button type="button" onClick={() => changePerson(person, { active: !person.active })} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:border-accent hover:text-accent" aria-label={`${person.active ? 'Deactivate' : 'Reactivate'} ${person.name}`}>{person.active ? 'Deactivate' : 'Reactivate'}</button></td></tr>)}
          {filtered.length === 0 && <tr><td colSpan={isAgents ? 5 : 6} className="py-12 text-center text-xs text-slate-400">No {isAgents ? 'agents' : 'users'} match your search.</td></tr>}
        </tbody>
      </table></div>}
      <div className="border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {people.length} {isAgents ? 'agents' : 'users'}</div>
    </div>
  </div>
}

function MiniStat({ label, value, icon: Icon, color = 'text-slate-700' }) {
  return <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-card"><div><p className="text-[11px] font-medium text-slate-400">{label}</p><p className={`mt-1 text-xl font-bold tracking-tight ${color}`}>{value}</p></div>{Icon && <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-accent"><Icon size={17} /></span>}</div>
}
