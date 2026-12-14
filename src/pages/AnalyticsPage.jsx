import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, Clock3, Download, Target } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Reveal from '../components/ui/Reveal'
import { monthlyChartData, priorityChartData, statusChartData } from '../data/sampleData'
import { getAdminAnalytics } from '../services/dashboardService'
import { DEMO_MODE } from '../services/runtimeConfig'

export default function AnalyticsPage() {
  const reduceMotion = useReducedMotion()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(!DEMO_MODE)
  const [error, setError] = useState('')

  useEffect(() => {
    if (DEMO_MODE) return undefined
    let active = true
    getAdminAnalytics().then((data) => {
      if (active) setAnalytics(data)
    }).catch((loadError) => {
      if (active) setError(loadError.response?.data?.message || 'Could not load analytics from the API.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const totalTickets = analytics?.totalTickets || 0
  const liveStatusData = useMemo(() => DEMO_MODE ? statusChartData : (analytics?.statusDistribution || []).map((item) => ({
    name: item._id,
    count: item.count,
    value: totalTickets ? Math.round((item.count / totalTickets) * 100) : 0,
    color: item._id === 'Open' ? '#4F6BED' : item._id === 'In Progress' ? '#F4A340' : item._id === 'Resolved' ? '#37B897' : '#8290A6',
  })), [analytics, totalTickets])
  const livePriorityData = useMemo(() => DEMO_MODE ? priorityChartData : (analytics?.priorityDistribution || []).map((item) => ({
    name: item._id,
    tickets: item.count,
    fill: item._id === 'Critical' ? '#F16B6B' : item._id === 'High' ? '#F4A340' : item._id === 'Medium' ? '#4F6BED' : '#37B897',
  })), [analytics])
  const chartData = DEMO_MODE ? monthlyChartData : (analytics?.agentWorkload || []).map((item) => ({
    month: item.agent.name,
    created: item.assigned,
    resolved: item.resolved,
  }))
  const metrics = DEMO_MODE
    ? [
      { title: 'Tickets created', value: '248', change: '+12.8%', icon: Activity },
      { title: 'Resolution rate', value: '94.2%', change: '+4.3%', icon: Target },
      { title: 'Avg. resolution time', value: '3.6h', change: '-18.2%', negativeGood: true, icon: Clock3 },
      { title: 'Customer satisfaction', value: '4.8/5', change: '+0.3', icon: BarChart3 },
    ]
    : [
      { title: 'Tickets in system', value: totalTickets, icon: Activity },
      { title: 'Resolution rate', value: `${totalTickets ? Math.round((analytics.resolvedTickets / totalTickets) * 100) : 0}%`, icon: Target },
      { title: 'Unassigned active tickets', value: analytics?.unassignedTickets ?? 0, icon: Clock3 },
      { title: 'Active support agents', value: analytics?.activeAgents ?? 0, icon: BarChart3 },
    ]
  return <div>
    <PageHeader eyebrow="Insights" title="Analytics" description="A clear view of your team's support performance." action={<Button variant="secondary"><Download size={15} /> Export report</Button>} />
    {error && <p role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</p>}
    {loading && <p className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">Loading live analytics…</p>}
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-card"><div><p className="text-xs font-semibold text-slate-700">Reporting period</p><p className="mt-0.5 text-[10px] text-slate-400">Compare performance over time</p></div><div className="flex gap-1 rounded-lg bg-slate-100 p-1">{['7 days', '30 days', '90 days', '12 months'].map((item, index) => <button key={item} className={`rounded-md px-3 py-1.5 text-[10px] font-semibold ${index === 1 ? 'bg-white text-accent shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{item}</button>)}</div></div>
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => <Metric key={metric.title} {...metric} />)}
    </div>
    <Reveal>
    <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_0.8fr]">
      <div className="card-hover rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><ChartTitle title={DEMO_MODE ? 'Ticket volume' : 'Agent workload'} subtitle={DEMO_MODE ? 'Created and resolved tickets over the past 6 months' : 'Assigned and resolved tickets by active agent'} /><div className="mt-3 h-[285px]"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="#eef1f6" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} /><Tooltip /><Bar dataKey="created" fill="#dbe4ff" radius={[4, 4, 0, 0]} barSize={24} isAnimationActive={!reduceMotion} animationDuration={420} /><Line type="monotone" dataKey="resolved" stroke="#4F6BED" strokeWidth={2.5} dot={{ r: 3, fill: '#4F6BED' }} isAnimationActive={!reduceMotion} animationDuration={420} /></ComposedChart></ResponsiveContainer></div><div className="mt-2 flex justify-center gap-5"><Legend color="#dbe4ff" label={DEMO_MODE ? 'Created' : 'Assigned'} /><Legend color="#4F6BED" label="Resolved" /></div></div>
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><ChartTitle title="Resolution breakdown" subtitle="How tickets are progressing" /><div className="h-[210px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={liveStatusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={4} stroke="none" isAnimationActive={!reduceMotion} animationDuration={420}>{liveStatusData.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="space-y-3">{liveStatusData.map((item) => <div key={item.name} className="flex items-center justify-between"><Legend color={item.color} label={item.name} /><span className="text-xs font-semibold text-slate-700">{item.value}%</span></div>)}</div></div>
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="card-hover rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><ChartTitle title="Tickets by priority" subtitle="Current ticket distribution" /><div className="mt-4 h-[230px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={livePriorityData} layout="vertical" margin={{ left: 3, right: 20 }}><CartesianGrid horizontal={false} stroke="#eef1f6" /><XAxis type="number" hide /><YAxis dataKey="name" type="category" width={60} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} /><Tooltip /><Bar dataKey="tickets" radius={[0, 5, 5, 0]} barSize={22} isAnimationActive={!reduceMotion} animationDuration={420}>{livePriorityData.map((item) => <Cell key={item.name} fill={item.fill} />)}</Bar></BarChart></ResponsiveContainer></div></div>
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><ChartTitle title={DEMO_MODE ? 'Team performance' : 'Agent workload'} subtitle={DEMO_MODE ? 'Key service-level indicators' : 'Current assignments by active agent'} /><div className="mt-5 divide-y divide-slate-100">{(DEMO_MODE ? [['First response time', '12 min', 'Within 15 min target', 'emerald'], ['Resolution within SLA', '96.4%', 'Target: 90%', 'emerald'], ['Tickets reopened', '3.2%', '↓ 1.1% this month', 'blue'], ['Customer satisfaction', '4.8 / 5', 'Based on 186 ratings', 'amber']] : (analytics?.agentWorkload || []).map((item) => [`${item.agent.name}`, `${item.assigned} assigned`, `${item.open} open · ${item.inProgress} in progress · ${item.resolved} resolved`, 'blue'])).map(([label, value, note, color]) => <div key={label} className="flex items-center justify-between py-4 first:pt-1"><div><p className="text-xs font-semibold text-slate-700">{label}</p><p className="mt-1 text-[10px] text-slate-400">{note}</p></div><span className={`rounded-lg px-2.5 py-1.5 text-sm font-bold ${color === 'emerald' ? 'bg-emerald-50 text-emerald-700' : color === 'amber' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>{value}</span></div>)}</div></div>
    </div>
    </Reveal>
  </div>
}

function Metric({ title, value, change, icon: Icon, negativeGood }) {
  return <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"><div className="flex items-center justify-between"><p className="text-xs font-medium text-slate-500">{title}</p><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-accent"><Icon size={16} /></span></div><div className="mt-4 flex items-end justify-between"><span className="text-[26px] font-bold tracking-tight text-slate-900">{value}</span>{change && <span className="mb-1 inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-600">{negativeGood ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{change}</span>}</div><p className="mt-1 text-[10px] text-slate-400">{change ? 'compared to last month' : 'Current system data'}</p></div>
}
function ChartTitle({ title, subtitle }) { return <div><h2 className="text-sm font-bold text-slate-800">{title}</h2><p className="mt-1 text-[11px] text-slate-400">{subtitle}</p></div> }
function Legend({ color, label }) { return <span className="flex items-center gap-2 text-[11px] text-slate-500"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />{label}</span> }
