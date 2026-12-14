import { useEffect, useMemo, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRight, CheckCircle2, CircleDot, Clock3, Plus, Ticket, TrendingUp, Users, UserRoundCheck, ClipboardList, CalendarCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import StatCard from '../components/dashboard/StatCard'
import ActivityFeed from '../components/dashboard/ActivityFeed'
import TicketTable from '../components/tickets/TicketTable'
import Reveal from '../components/ui/Reveal'
import { activities as demoActivities } from '../data/sampleData'
import { getDirectoryPeople } from '../data/demoDirectory'
import { useAuth } from '../context/AuthContext'
import { getTickets } from '../services/ticketService'
import { getAdminAnalytics, getDashboardStats } from '../services/dashboardService'
import { DEMO_MODE } from '../services/runtimeConfig'

const stateIcons = { Open: CircleDot, 'In Progress': Clock3, Resolved: CheckCircle2 }

export default function DashboardPage({ role }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [dashboardStats, setDashboardStats] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const reduceMotion = useReducedMotion()
  const { user } = useAuth()

  useEffect(() => {
    let active = true
    setError('')
    setLoading(true)
    Promise.all([
      getTickets({ user }),
      getDashboardStats(),
      role === 'admin' ? getAdminAnalytics() : Promise.resolve(null),
    ]).then(([data, stats, report]) => {
      if (!active) return
      setTickets(data)
      setDashboardStats(stats)
      setAnalytics(report)
    }).catch(() => {
      if (active) setError('We couldn’t load your ticket information. Please try again.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [user, role])

  const counts = useMemo(() => ({
    total: dashboardStats?.totalTickets ?? dashboardStats?.assignedToMe ?? tickets.length,
    open: dashboardStats?.openTickets ?? dashboardStats?.newAssignments ?? tickets.filter((ticket) => ticket.status === 'Open').length,
    progress: dashboardStats?.inProgressTickets ?? dashboardStats?.inProgress ?? tickets.filter((ticket) => ticket.status === 'In Progress').length,
    resolved: dashboardStats?.resolvedTickets ?? tickets.filter((ticket) => ticket.status === 'Resolved').length,
  }), [tickets, dashboardStats])
  const resolvedThisWeek = tickets.filter((ticket) => {
    if (!ticket.resolvedAt) return false
    const resolved = new Date(ticket.resolvedAt)
    const start = new Date()
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
    start.setHours(0, 0, 0, 0)
    return resolved >= start
  }).length
  const copy = {
    admin: ['Admin dashboard', `Good morning, ${user.name.split(' ')[0]}`, 'Here’s what’s happening across your support team today.'],
    agent: ['Agent dashboard', `Welcome back, ${user.name.split(' ')[0]}`, 'Review your assigned queue and keep each request moving.'],
    user: ['Employee dashboard', `Welcome back, ${user.name.split(' ')[0]}`, 'Track your support requests and get the help you need.'],
  }[role]
  const [eyebrow, greeting, description] = copy
  const action = role === 'agent'
    ? <Button to="/tickets/assigned"><Ticket size={16} /> Open assigned queue</Button>
    : <Button to="/tickets/new"><Plus size={16} /> {role === 'user' ? 'Create new ticket' : 'Create ticket'}</Button>

  const stats = role === 'admin'
    ? [
      { title: 'Total tickets', value: counts.total, note: 'Across all requesters', icon: Ticket, tone: 'blue' },
      { title: 'Open tickets', value: counts.open, note: 'Awaiting a response', icon: CircleDot, tone: 'violet' },
      { title: 'In progress', value: counts.progress, note: 'Being worked on', icon: Clock3, tone: 'amber' },
      { title: 'Resolved tickets', value: counts.resolved, note: 'Successfully closed', icon: CheckCircle2, tone: 'green' },
      { title: 'Total users', value: dashboardStats?.totalUsers ?? getDirectoryPeople('users').length, note: 'Registered employees', icon: Users, tone: 'blue' },
      { title: 'Active support agents', value: dashboardStats?.activeAgents ?? getDirectoryPeople('agents').filter((agent) => agent.active).length, note: 'Available on the team', icon: UserRoundCheck, tone: 'green' },
    ]
    : role === 'agent'
      ? [
        { title: 'Assigned to me', value: counts.total, note: 'In your current queue', icon: Ticket, tone: 'blue' },
        { title: 'New assignments', value: counts.open, note: 'Awaiting investigation', icon: CircleDot, tone: 'violet' },
        { title: 'In progress', value: counts.progress, note: 'Currently being worked', icon: Clock3, tone: 'amber' },
        { title: 'Resolved this week', value: dashboardStats?.resolvedThisWeek ?? resolvedThisWeek, note: 'Completed since Monday', icon: CalendarCheck, tone: 'green' },
      ]
      : [
        { title: 'Total tickets raised', value: counts.total, note: 'Your support requests', icon: Ticket, tone: 'blue' },
        { title: 'Open tickets', value: counts.open, note: 'Waiting for support', icon: CircleDot, tone: 'violet' },
        { title: 'In progress', value: counts.progress, note: 'Being worked on', icon: Clock3, tone: 'amber' },
        { title: 'Resolved', value: counts.resolved, note: 'Completed requests', icon: CheckCircle2, tone: 'green' },
      ]

  return <div>
    <PageHeader eyebrow={eyebrow} title={greeting} description={description} action={action} />
    <div className={`mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 ${role === 'admin' ? 'xl:grid-cols-3' : 'xl:grid-cols-4'}`}>
      {stats.map((stat, index) => <StatCard key={stat.title} {...stat} index={index} />)}
    </div>
    {role === 'admin'
      ? <AdminDashboard tickets={tickets} page={page} setPage={setPage} loading={loading} error={error} reduceMotion={reduceMotion} analytics={analytics} />
      : <RoleDashboard role={role} tickets={tickets} page={page} setPage={setPage} loading={loading} error={error} />}
  </div>
}

function AdminDashboard({ tickets, page, setPage, loading, error, reduceMotion, analytics }) {
  const liveStatuses = analytics?.statusDistribution || []
  const total = DEMO_MODE ? tickets.length : liveStatuses.reduce((sum, item) => sum + item.count, 0)
  const distribution = [
    { name: 'Open', color: '#4F6BED' },
    { name: 'In Progress', color: '#F4A340' },
    { name: 'Resolved', color: '#37B897' },
    ...(!DEMO_MODE && liveStatuses.some((item) => item._id === 'Closed') ? [{ name: 'Closed', color: '#8290A6' }] : []),
  ].map((item) => {
    const count = DEMO_MODE
      ? tickets.filter((ticket) => ticket.status === item.name).length
      : liveStatuses.find((statusItem) => statusItem._id === item.name)?.count || 0
    return { ...item, value: total ? Math.round((count / total) * 100) : 0, count }
  })
  const priorities = [
    { name: 'Critical', fill: '#F16B6B' },
    { name: 'High', fill: '#F4A340' },
    { name: 'Medium', fill: '#4F6BED' },
    { name: 'Low', fill: '#37B897' },
  ].map((item) => ({
    ...item,
    tickets: DEMO_MODE
      ? tickets.filter((ticket) => ticket.priority === item.name).length
      : analytics?.priorityDistribution?.find((priorityItem) => priorityItem._id === item.name)?.count || 0,
  }))
  return <>
    <Reveal className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-[1.13fr_0.87fr]">
      <div className="card-hover rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
        <div className="mb-1 flex items-start justify-between"><div><h2 className="text-sm font-bold text-slate-800">Ticket status</h2><p className="mt-1 text-[11px] text-slate-400">Current distribution of all tickets</p></div><span className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[10px] font-medium text-slate-500">All time</span></div>
        <div className="flex flex-col items-center sm:flex-row">
          <div className="h-[205px] w-full sm:w-1/2"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={83} paddingAngle={4} stroke="none" isAnimationActive={!reduceMotion} animationDuration={420}>{distribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip formatter={(value) => [`${value}%`, 'Tickets']} /></PieChart></ResponsiveContainer></div>
          <div className="w-full space-y-4 sm:w-1/2 sm:pl-4">{distribution.map((item) => <div key={item.name} className="flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-xs text-slate-500">{item.name}</span></div><div className="flex items-center gap-2"><span className="text-xs font-bold text-slate-800">{item.value}%</span><span className="text-[10px] text-slate-400">{item.count} tickets</span></div></div>)}</div>
        </div>
      </div>
      <div className="card-hover rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3"><h2 className="text-sm font-bold text-slate-800">Tickets by priority</h2><p className="mt-1 text-[11px] text-slate-400">Active tickets grouped by urgency</p></div>
        <div className="h-[215px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={priorities} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#eef1f6" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} /><Tooltip cursor={{ fill: '#f8fafc' }} /><Bar dataKey="tickets" radius={[5, 5, 0, 0]} barSize={30} isAnimationActive={!reduceMotion} animationDuration={420}>{priorities.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
      </div>
    </Reveal>
    <Reveal className="grid grid-cols-1 gap-5 2xl:grid-cols-[1.55fr_0.7fr]">
      <section><div className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-bold text-slate-800">Recent tickets</h2><p className="mt-1 text-[11px] text-slate-400">Latest updates from the entire support queue</p></div><Link to="/tickets" className="flex items-center gap-1 text-xs font-semibold text-accent hover:underline">View all <ArrowRight size={14} /></Link></div>
        {error ? <LoadError message={error} /> : loading ? <LoadingState /> : <TicketTable rows={tickets.slice(0, 6)} page={page} setPage={setPage} pageSize={6} compact />}
      </section>
      <div className="space-y-5"><ActivityFeed activities={DEMO_MODE ? demoActivities : (analytics?.recentActivity || []).map(mapActivity)} /><div className="card-hover rounded-xl bg-gradient-to-br from-accent to-[#7889F5] p-5 text-white shadow-card"><div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/15"><TrendingUp size={18} /></div><h3 className="text-sm font-bold">{DEMO_MODE ? 'Your team is on a roll' : 'Live queue health'}</h3><p className="mt-1.5 text-[11px] leading-5 text-blue-50">{DEMO_MODE ? 'Tickets are being resolved 18% faster than last month. Keep it up!' : 'Workload and ticket activity are sourced from your ResolveDesk API.'}</p><Link to="/analytics" className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-white hover:underline">Explore analytics <ArrowRight size={13} /></Link></div></div>
    </Reveal>
  </>
}

function mapActivity(entry) {
  const actor = entry.performedBy?.name || 'A workspace member'
  const label = entry.action === 'created'
    ? `${actor} created a ticket`
    : entry.action === 'assigned'
      ? `Ticket assigned to ${entry.newValue}`
      : entry.action === 'status_changed'
        ? `${actor} changed status to ${entry.newValue}`
        : entry.action === 'commented'
          ? `${actor} added a comment`
          : `${actor} updated a ticket`
  return { id: entry.id || entry._id, label, time: entry.createdAt }
}

function RoleDashboard({ role, tickets, page, setPage, loading, error }) {
  const title = role === 'agent' ? 'Assigned tickets' : 'Your recent tickets'
  const description = role === 'agent' ? 'Requests currently assigned to your support queue.' : 'The latest updates on requests you have raised.'
  const emptyTitle = role === 'agent' ? 'Your queue is clear' : 'No tickets yet'
  const emptyDescription = role === 'agent' ? 'New assignments will appear here when they are routed to you.' : 'Create a support request and we’ll help get it resolved.'
  return <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.7fr)]">
    <section>
      <div className="mb-4"><h2 className="text-sm font-bold text-slate-800">{title}</h2><p className="mt-1 text-[11px] text-slate-400">{description}</p></div>
      {error ? <LoadError message={error} /> : loading ? <LoadingState /> : tickets.length
        ? <TicketTable rows={tickets.slice(0, 6)} page={page} setPage={setPage} pageSize={6} />
        : <EmptyState title={emptyTitle} description={emptyDescription} action={role === 'user'} />}
    </section>
    <aside className="space-y-5">
      {role === 'agent'
        ? <WorkloadCard tickets={tickets} />
        : <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"><div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-accent"><ClipboardList size={17} /></div><h3 className="text-sm font-bold text-slate-800">Your requests, in one place</h3><p className="mt-1.5 text-[11px] leading-5 text-slate-500">Follow status changes, reply to your support team, and revisit resolved tickets whenever you need them.</p><Link to="/tickets/history" className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline">View ticket history <ArrowRight size={13} /></Link></div>}
      {role === 'agent' && <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-5"><h3 className="text-xs font-bold text-slate-800">Support tip</h3><p className="mt-1.5 text-[11px] leading-5 text-slate-500">Keep requesters informed with investigation notes and clear status updates.</p></div>}
    </aside>
  </div>
}

function WorkloadCard({ tickets }) {
  const items = ['Open', 'In Progress', 'Resolved'].map((status) => ({ status, count: tickets.filter((ticket) => ticket.status === status).length, Icon: stateIcons[status] }))
  const maximum = Math.max(1, tickets.length)
  return <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"><h3 className="text-sm font-bold text-slate-800">Workload overview</h3><p className="mt-1 text-[11px] text-slate-400">Current status of your assigned tickets</p><div className="mt-5 space-y-4">{items.map(({ status, count, Icon }) => <div key={status}><div className="mb-1.5 flex items-center justify-between"><span className="flex items-center gap-2 text-[11px] font-medium text-slate-600"><Icon size={13} />{status}</span><span className="text-xs font-bold text-slate-800">{count}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${status === 'Open' ? 'bg-blue-500' : status === 'In Progress' ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${(count / maximum) * 100}%` }} /></div></div>)}</div><Link to="/tickets/assigned" className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline">Review queue <ArrowRight size={13} /></Link></div>
}

function EmptyState({ title, description, action }) {
  return <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-accent"><Ticket size={19} /></div><h3 className="text-sm font-bold text-slate-800">{title}</h3><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">{description}</p>{action && <Button to="/tickets/new" className="mt-5"><Plus size={14} /> Create new ticket</Button>}</div>
}

function LoadError({ message }) {
  return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-xs font-medium text-rose-700">{message}</div>
}

function LoadingState() {
  return <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card"><div className="space-y-5">{[1, 2, 3, 4].map((item) => <div key={item} className="flex animate-pulse gap-4"><div className="h-9 w-24 rounded bg-slate-100" /><div className="h-9 flex-1 rounded bg-slate-100" /><div className="h-9 w-24 rounded bg-slate-100" /></div>)}</div><p className="sr-only">Loading tickets…</p></div>
}
