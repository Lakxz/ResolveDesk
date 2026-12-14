import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, Navigate, Outlet, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { Bell, ChevronDown, Command, Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import Sidebar from './Sidebar'
import CommandPalette from './CommandPalette'
import NotificationDrawer from './NotificationDrawer'
import { Avatar } from '../ui/Badge'
import { useAppFeedback } from '../ui/AppFeedback'
import { useAuth } from '../../context/AuthContext'

const titles = {
  '/admin/dashboard': 'Overview',
  '/user/dashboard': 'Overview',
  '/agent/dashboard': 'Overview',
  '/tickets': 'All tickets',
  '/tickets/assign': 'Assign tickets',
  '/tickets/mine': 'My tickets',
  '/tickets/history': 'Ticket history',
  '/tickets/assigned': 'Assigned to me',
  '/tickets/new': 'Create ticket',
  '/agents': 'Agent management',
  '/users': 'User management',
  '/analytics': 'Analytics',
  '/reports': 'Reports',
  '/profile': 'My profile',
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(3)
  const location = useLocation()
  const navigate = useNavigate()
  const outlet = useOutlet()
  const reduceMotion = useReducedMotion()
  const { theme, setTheme, notify } = useAppFeedback()
  const { user, loading, authError, logout } = useAuth()
  const detail = /^\/tickets\/(?:RD|TKT)-\d+$/i.test(location.pathname)
  const title = detail ? 'Ticket details' : (titles[location.pathname] || 'ResolveDesk')
  const initials = user?.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      } else if (event.key === 'Escape') {
        setPaletteOpen(false)
        setNotificationsOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-slate-400">Checking your session…</div>
  if (authError) return <div role="alert" className="m-8 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{authError}</div>
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="app-shell relative min-h-screen bg-canvas text-slate-900 transition-colors duration-200">
      <Sidebar
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        notify={notify}
        role={user.role}
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onSignOut={async () => {
          try {
            await logout()
            navigate('/login', { replace: true })
          } catch (error) {
            notify(error.response?.data?.message || 'Could not sign out. Please try again.', 'error')
          }
        }}
      />
      {sidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <div className={`app-content relative z-10 min-h-screen transition-[padding] duration-[240ms] ${sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[252px]'}`}>
        <header className="glass-header sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 transition-colors sm:px-7 lg:px-8">
          <div className="flex items-center gap-2.5">
            <button className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button>
            <button onClick={() => setSidebarCollapsed((value) => !value)} className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:block" title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
            <div className="hidden h-5 border-l border-slate-200 sm:block" />
            <div><p className="hidden text-[10px] font-medium text-slate-400 sm:block">Workspace <span className="mx-1.5 text-slate-300">/</span><span className="text-slate-600">{title}</span></p><p className="text-sm font-semibold text-slate-800 sm:hidden">{title}</p></div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button onClick={() => setPaletteOpen(true)} className="glass-search flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 text-slate-400 transition hover:border-slate-300 hover:bg-slate-50 md:w-60 md:px-3" aria-label="Open command palette">
              <Search size={15} /><span className="hidden flex-1 text-left text-[11px] md:block">Search anything...</span><span className="hidden items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] text-slate-400 md:flex"><Command size={9} /> K</span>
            </button>
            <motion.button onClick={() => setNotificationsOpen(true)} whileHover={reduceMotion ? undefined : { y: -1 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }} transition={{ duration: 0.18 }} className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100" aria-label={`Open notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} title="Notifications"><Bell size={18} />{unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-rose-500 px-0.5 text-[8px] font-bold text-white">{unreadCount}</span>}</motion.button>
            <div className="hidden h-7 border-l border-slate-200 sm:block" />
            <Link to="/profile" className="flex items-center gap-2 rounded-lg py-1 pl-1 transition hover:bg-slate-50" title="Open profile">
              <Avatar initials={initials} color={user.role === 'admin' ? 'bg-violet-100 text-violet-700' : user.role === 'agent' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'} />
              <span className="hidden text-left sm:block"><span className="block text-[11px] font-semibold text-slate-800">{user.name}</span><span className="block text-[9px] text-slate-400">{user.roleLabel}</span></span>
              <ChevronDown size={13} className="hidden text-slate-400 sm:block" />
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} initial={reduceMotion ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -4 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}>
              {outlet || <Outlet />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} role={user.role} />
      <NotificationDrawer open={notificationsOpen} onClose={() => setNotificationsOpen(false)} notify={notify} onUnreadChange={setUnreadCount} role={user.role} />
    </div>
  )
}
