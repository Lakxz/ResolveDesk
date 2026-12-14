import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, LifeBuoy } from 'lucide-react'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { dashboardPathByRole } from '../data/demoAccounts'
import { DEMO_MODE } from '../services/runtimeConfig'

export default function RegisterPage() {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { user, loading, register } = useAuth()
  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!data.get('name') || !/^\S+@\S+\.\S+$/.test(data.get('email'))) return setError('Add your name and a valid work email.')
    if (String(data.get('password')).length < 8) return setError('Your password must be at least 8 characters.')
    if (data.get('password') !== data.get('confirm')) return setError('The passwords do not match.')
    if (!data.get('terms')) return setError('Please accept the Terms of Service to continue.')
    setError('')
    setSubmitting(true)
    try {
      const newUser = await register({
        name: String(data.get('name')),
        email: String(data.get('email')),
        password: String(data.get('password')),
      })
      navigate(dashboardPathByRole[newUser.role], { replace: true })
    } catch (registerError) {
      setError(registerError.response?.data?.message || registerError.message || 'Account creation failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-400">Checking your session…</div>
  if (user) return <Navigate to={dashboardPathByRole[user.role]} replace />
  return <div className="grid min-h-screen bg-white lg:grid-cols-[0.92fr_1.08fr]">
    <div className="relative hidden flex-col justify-between overflow-hidden bg-navy px-14 py-12 text-white lg:flex xl:px-20">
      <Link to="/login" className="relative flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent"><LifeBuoy size={22} /></span><span className="text-lg font-bold">Resolve<span className="text-blue-300">Desk</span></span></Link>
      <div className="relative max-w-[440px]"><p className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-blue-300">Get started today</p><h2 className="text-[40px] font-bold leading-tight tracking-[-0.04em]">A better support experience starts here.</h2><p className="mt-5 text-sm leading-6 text-slate-300">Bring every IT request into one clear, collaborative space. Create your workspace in less than a minute.</p><div className="mt-10 space-y-4 text-sm text-slate-200"><p>✓ &nbsp; One place for every support request</p><p>✓ &nbsp; Clear ownership and faster resolutions</p><p>✓ &nbsp; Insights your team can act on</p></div></div>
      <p className="text-[10px] text-slate-500">© 2025 ResolveDesk, Inc.</p>
    </div>
    <div className="flex items-center justify-center px-6 py-10 sm:px-12"><div className="w-full max-w-[420px]">
      <div className="mb-8 flex items-center gap-2.5 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white"><LifeBuoy size={20} /></span><span className="font-bold text-slate-900">Resolve<span className="text-accent">Desk</span></span></div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent">Create your account</p><h1 className="text-[30px] font-bold tracking-[-0.04em] text-slate-900">Start your free workspace</h1><p className="mt-2 text-sm text-slate-500">Your public registration always starts with the User role.</p>
      <form onSubmit={submit} noValidate className="mt-7 space-y-4">
        <Field label="Full name" name="name" placeholder="Alex Morgan" />
        <Field label="Work email" name="email" placeholder="you@company.com" type="email" />
        <Field label="Company name" name="company" placeholder="Acme Inc." />
        <Field label="Password" name="password" placeholder="At least 8 characters" type="password" />
        <Field label="Confirm password" name="confirm" placeholder="Enter password again" type="password" />
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
        <label className="flex items-start gap-2 pt-1 text-[11px] leading-5 text-slate-500"><input required name="terms" type="checkbox" className="mt-1 rounded border-slate-300 text-accent focus:ring-accent" /><span>I agree to the <a href="#terms" className="font-semibold text-accent">Terms of Service</a> and <a href="#privacy" className="font-semibold text-accent">Privacy Policy</a>.</span></label>
        <Button type="submit" disabled={submitting} className="h-11 w-full">{submitting ? 'Creating account…' : 'Create account'} <ArrowRight size={16} /></Button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-accent hover:underline">Sign in</Link></p>
      <p className="mt-4 text-center text-[10px] leading-5 text-slate-400">{DEMO_MODE ? 'This demo keeps the new account in browser memory only.' : 'Public registrations are assigned the User role by the server.'}</p>
    </div></div>
  </div>
}

function Field({ label, ...props }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span><input required {...props} className="h-10 w-full rounded-lg border border-slate-200 bg-transparent px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-blue-100" /></label>
}
