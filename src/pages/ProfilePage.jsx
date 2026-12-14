import { useState } from 'react'
import { Camera, Check, KeyRound, Mail, MapPin, Save, ShieldCheck, UserRound } from 'lucide-react'
import { Avatar } from '../components/ui/Badge'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

export default function ProfilePage() {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const { user, updateProfile } = useAuth()
  const initials = user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!String(data.get('name')).trim() || !/^\S+@\S+\.\S+$/.test(String(data.get('email')))) {
      setError('Please enter your name and a valid email address.')
      setSaved(false)
      return
    }
    setError('')
    try {
      await updateProfile({ name: String(data.get('name')), email: String(data.get('email')) })
      setSaved(true)
      window.setTimeout(() => setSaved(false), 3000)
    } catch (saveError) {
      setError(saveError.response?.data?.message || saveError.message || 'Profile changes could not be saved.')
      setSaved(false)
    }
  }
  return <div>
    <PageHeader eyebrow="Account" title="My profile" description="Manage your personal information and account preferences." />
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <form onSubmit={submit} noValidate className="space-y-5">
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><div className="mb-5 flex items-center gap-2"><UserRound size={16} className="text-accent" /><h2 className="text-sm font-bold text-slate-800">Personal information</h2></div>
          <div className="mb-6 flex items-center gap-4"><div className="relative"><Avatar initials={initials} color={user.role === 'admin' ? 'bg-violet-100 text-violet-700' : user.role === 'agent' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'} size="lg" interactive /><button type="button" className="absolute -bottom-1 -right-1 rounded-full border-2 border-white bg-accent p-1.5 text-white hover:bg-blue-700" aria-label="Change profile photo"><Camera size={12} /></button></div><div><p className="text-sm font-semibold text-slate-800">Profile photo</p><p className="mt-1 text-[10px] text-slate-400">JPG, GIF or PNG. 1MB max.</p></div></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Field label="Full name" name="name" defaultValue={user.name} /><Field label="Work email" name="email" type="email" defaultValue={user.email} /><Field label="Job title" name="title" defaultValue={user.title} /><Field label="Department" name="department" defaultValue={user.department} /></div>
          <label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">About</span><textarea rows="3" defaultValue="Helping our team stay productive and connected." className="form-input resize-y py-3" /></label>
        </section>
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"><div className="mb-5 flex items-center gap-2"><ShieldCheck size={16} className="text-accent" /><h2 className="text-sm font-bold text-slate-800">Security</h2></div><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="text-xs font-semibold text-slate-700">Password</p><p className="mt-1 text-[10px] text-slate-400">Last updated 3 months ago</p></div><Button variant="secondary"><KeyRound size={14} /> Change password</Button></div></section>
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">{error}</p>}
        {saved && <p role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"><Check size={14} /> Profile changes saved.</p>}
        <div className="flex justify-end"><Button type="submit"><Save size={15} /> Save changes</Button></div>
      </form>
      <aside className="space-y-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"><h3 className="text-sm font-bold text-slate-800">Account overview</h3><div className="mt-5 flex items-center gap-3"><Avatar initials={initials} color="bg-violet-100 text-violet-700" /><div><p className="text-xs font-semibold text-slate-800">{user.name}</p><p className="mt-0.5 text-[10px] text-slate-400">{user.roleLabel}</p></div></div><div className="mt-5 space-y-3 border-t border-slate-100 pt-4"><OverviewItem icon={Mail} label="Email" value={user.email} /><OverviewItem icon={MapPin} label="Department" value={user.department || 'Not set'} /></div></div>
        <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-5"><h3 className="text-xs font-bold text-slate-800">Two-factor authentication</h3><p className="mt-1.5 text-[11px] leading-5 text-slate-500">Add another layer of security to your account.</p><button className="mt-3 text-[11px] font-semibold text-accent hover:underline">Enable 2FA</button></div>
      </aside>
    </div>
  </div>
}
function Field({ label, ...props }) { return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span><input {...props} className="form-input" /></label> }
function OverviewItem({ icon: Icon, label, value }) { return <div className="flex gap-2.5"><Icon size={14} className="mt-0.5 text-slate-400" /><div><p className="text-[10px] text-slate-400">{label}</p><p className="mt-0.5 text-[11px] font-medium text-slate-700">{value}</p></div></div> }
