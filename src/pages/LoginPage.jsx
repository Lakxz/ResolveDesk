import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LifeBuoy, LockKeyhole, Mail } from 'lucide-react'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { demoAccounts, dashboardPathByRole } from '../data/demoAccounts'
import { DEMO_MODE } from '../services/runtimeConfig'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [role, setRole] = useState('user')
  const [email, setEmail] = useState(() => DEMO_MODE ? demoAccounts.user.email : '')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { user, loading, login } = useAuth()
  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid work email address.')
    if (!form.get('password')) return setError('Enter your password to continue.')
    setError('')
    setSubmitting(true)
    try {
      const sessionUser = await login({ email, password: String(form.get('password')), ...(DEMO_MODE ? { role } : {}) })
      navigate(dashboardPathByRole[sessionUser.role], { replace: true })
    } catch (loginError) {
      setError(loginError.response?.data?.message || loginError.message || 'Sign in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-400">Checking your session…</div>
  if (user) return <Navigate to={dashboardPathByRole[user.role]} replace />
  return <AuthShell>
    <div className="w-full max-w-[420px]">
      <div className="mb-8 flex items-center gap-2.5 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white"><LifeBuoy size={20} /></span><span className="font-bold text-slate-900">Resolve<span className="text-accent">Desk</span></span></div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent">Welcome back</p>
      <h1 className="text-[30px] font-bold tracking-[-0.04em] text-slate-900">Sign in to your account</h1>
      <p className="mt-2 text-sm text-slate-500">{DEMO_MODE ? 'Choose a demo role to explore the right support workspace.' : 'Sign in with your ResolveDesk account.'}</p>
      <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
        {DEMO_MODE && <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">Demo workspace role</span><select aria-label="Demo workspace role" value={role} onChange={(event) => { const nextRole = event.target.value; setRole(nextRole); setEmail(demoAccounts[nextRole].email) }} className="form-input"><option value="user">User / Employee</option><option value="agent">Support Agent</option><option value="admin">Administrator</option></select><span className="mt-1.5 block text-[10px] text-slate-400">Role switching is for local development and product testing only.</span></label>}
        <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">Work email</span><span className="flex h-11 items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-blue-100"><Mail size={16} className="text-slate-400" /><input name="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="you@company.com" className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" /></span></label>
        <label className="block"><span className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">Password <a href="#forgot" className="font-medium text-accent hover:underline">Forgot password?</a></span><span className="flex h-11 items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-blue-100"><LockKeyhole size={16} className="text-slate-400" /><input name="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
        <label className="flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" className="rounded border-slate-300 text-accent focus:ring-accent" /> Keep me signed in</label>
        <Button type="submit" disabled={submitting} className="h-11 w-full">{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></Button>
      </form>
      <p className="mt-7 text-center text-xs text-slate-500">Don&apos;t have an account? <Link to="/register" className="font-semibold text-accent hover:underline">Create one</Link></p>
      <p className="mt-8 text-center text-[10px] leading-5 text-slate-400">{DEMO_MODE ? 'Demo access is stored only in this browser.' : 'Your session is managed by a secure HTTP-only cookie.'}</p>
    </div>
  </AuthShell>
}

function AuthShell({ children }) {
  return <div className="grid min-h-screen bg-white lg:grid-cols-[1fr_1fr]">
    <div className="relative hidden overflow-hidden bg-navy px-14 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
      <div className="absolute -right-36 -top-32 h-[500px] w-[500px] rounded-full border border-white/[0.06]" /><div className="absolute -right-16 -top-12 h-[340px] w-[340px] rounded-full border border-white/[0.07]" />
      <Link to="/login" className="relative flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent"><LifeBuoy size={22} /></span><span className="text-lg font-bold">Resolve<span className="text-blue-300">Desk</span></span></Link>
      <div className="relative max-w-[470px]"><div className="mb-7 flex items-center gap-1 text-amber-300">★★★★★ <span className="ml-2 text-xs text-slate-300">Loved by IT teams everywhere</span></div><h2 className="text-[42px] font-bold leading-[1.13] tracking-[-0.04em]">Support that keeps your team <span className="text-blue-300">moving forward.</span></h2><p className="mt-5 max-w-[400px] text-sm leading-6 text-slate-300">One simple workspace for every request, conversation, and resolution. Less chasing. More doing.</p>
        <div className="mt-10 flex items-center gap-4"><div className="flex -space-x-2">{['bg-blue-300', 'bg-rose-300', 'bg-amber-300', 'bg-emerald-300'].map((c, i) => <span key={i} className={`h-8 w-8 rounded-full border-2 border-navy ${c}`} />)}</div><p className="text-xs text-slate-300"><span className="font-semibold text-white">2,400+</span> teams work better with ResolveDesk</p></div>
      </div>
      <p className="relative text-[10px] text-slate-500">© 2025 ResolveDesk, Inc. All rights reserved.</p>
    </div>
    <div className="flex items-center justify-center px-6 py-10 sm:px-12"><div className="w-full max-w-[420px]">{children}</div></div>
  </div>
}
