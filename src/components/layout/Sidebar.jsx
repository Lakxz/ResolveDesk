import { NavLink } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Activity, BarChart3, Bell, CircleHelp, ClipboardList, FileText, LayoutDashboard, LifeBuoy, LogOut, Moon, PanelLeftClose, Plus, Settings, Sun, Ticket, UserRound, Users, X } from 'lucide-react'
import { dashboardPathByRole } from '../../data/demoAccounts'

const navigationByRole = {
  admin: [
    { label: 'WORKSPACE', items: [{ label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard }, { label: 'All tickets', to: '/tickets', icon: Ticket }, { label: 'Assign tickets', to: '/tickets/assign', icon: ClipboardList }] },
    { label: 'MANAGE', items: [{ label: 'User management', to: '/users', icon: UserRound }, { label: 'Agent management', to: '/agents', icon: Users }, { label: 'Analytics', to: '/analytics', icon: BarChart3 }, { label: 'Reports', to: '/reports', icon: FileText }] },
  ],
  agent: [
    { label: 'WORKSPACE', items: [{ label: 'Overview', to: '/agent/dashboard', icon: LayoutDashboard }, { label: 'Assigned tickets', to: '/tickets/assigned', icon: Ticket }] },
  ],
  user: [
    { label: 'MY SUPPORT', items: [{ label: 'Overview', to: '/user/dashboard', icon: LayoutDashboard }, { label: 'Create new ticket', to: '/tickets/new', icon: Plus }, { label: 'My tickets', to: '/tickets/mine', icon: Ticket }, { label: 'Ticket history', to: '/tickets/history', icon: Activity }] },
  ],
}

export default function Sidebar({ open, onClose, collapsed, onToggleCollapse, theme, onToggleTheme, notify, role, onOpenNotifications, onSignOut, unreadCount = 0 }) {
  const reduceMotion = useReducedMotion()
  const groups = navigationByRole[role] || navigationByRole.user

  return (
    <aside className={`sidebar-shell fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden bg-navy text-white shadow-xl shadow-slate-900/10 transition-[width,transform] duration-[240ms] lg:translate-x-0 ${collapsed ? 'w-[76px]' : 'w-[252px]'} ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className={`flex h-[68px] shrink-0 items-center border-b border-white/[0.08] ${collapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
        <NavLink to={dashboardPathByRole[role] || '/user/dashboard'} onClick={onClose} className="flex min-w-0 items-center gap-3" title="ResolveDesk">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-950/30"><LifeBuoy size={19} strokeWidth={2.2} /></span>
          {!collapsed && <span className="whitespace-nowrap text-[15px] font-bold tracking-[-0.035em]">Resolve<span className="text-blue-300">Desk</span></span>}
        </NavLink>
        {!collapsed && <button className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close menu"><X size={17} /></button>}
      </div>
      {(role === 'user' || role === 'admin') && <div className={`shrink-0 pt-5 ${collapsed ? 'px-3' : 'px-4'}`}>
        <NavLink to="/tickets/new" onClick={onClose} title={collapsed ? 'Create ticket' : undefined} className={`new-ticket-link group flex h-10 items-center rounded-lg bg-accent text-[12px] font-semibold text-white shadow-md shadow-blue-950/25 transition hover:bg-blue-500 active:scale-[.98] ${collapsed ? 'justify-center px-0' : 'justify-between px-3'}`}>
          <span className={`flex items-center ${collapsed ? '' : 'gap-2.5'}`}><Plus size={17} /><span className={collapsed ? 'sr-only' : 'whitespace-nowrap'}>{role === 'user' ? 'Create new ticket' : 'Create ticket'}</span></span>{!collapsed && <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px]">N</span>}
        </NavLink>
      </div>}
      <nav className={`mt-6 flex-1 space-y-6 overflow-y-auto overscroll-contain pb-4 ${collapsed ? 'px-2.5' : 'px-3'}`}>
        {groups.map((group) => <div key={group.label}>
          {!collapsed && <p className="mb-2 px-3 text-[9px] font-bold tracking-[0.14em] text-slate-500">{group.label}</p>}
          <div className="space-y-1">
            {group.items.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} onClick={onClose} title={collapsed ? label : undefined} className={({ isActive }) => `nav-item group/nav ${collapsed ? 'justify-center px-0' : ''} ${isActive ? 'nav-item-active' : ''}`}>
              {({ isActive }) => <><motion.span className="flex shrink-0" whileHover={reduceMotion ? undefined : { scale: 1.04 }} transition={{ duration: 0.16 }}><Icon size={17} strokeWidth={1.8} /></motion.span>
                {!collapsed && <span className="flex-1 whitespace-nowrap">{label}</span>}
                {isActive && <motion.span layoutId="sidebar-active-indicator" className="nav-active-indicator" transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }} />}
              </>}
            </NavLink>)}
          </div>
        </div>)}
        <button type="button" onClick={() => { onOpenNotifications(); onClose() }} title={collapsed ? 'Notifications' : undefined} className={`nav-item w-full ${collapsed ? 'justify-center px-0' : ''}`}>
          <Bell size={17} strokeWidth={1.8} />{!collapsed && <><span className="flex-1 text-left">Notifications</span>{unreadCount > 0 && <span className="rounded-md bg-rose-500 px-1.5 py-0.5 text-[9px] font-semibold text-white">{unreadCount}</span>}</>}
        </button>
      </nav>
      <div className={`shrink-0 space-y-1 border-t border-white/[0.08] py-3 ${collapsed ? 'px-2.5' : 'px-3'}`}>
        <NavLink to="/profile" onClick={onClose} title={collapsed ? (role === 'admin' ? 'Settings' : 'My profile') : undefined} className={({ isActive }) => `nav-item ${collapsed ? 'justify-center px-0' : ''} ${isActive ? 'nav-item-active' : ''}`}><Settings size={17} />{!collapsed && <span>{role === 'admin' ? 'Settings' : 'My profile'}</span>}</NavLink>
        <button onClick={() => notify('Help center is coming soon.', 'info')} title={collapsed ? 'Help center' : undefined} className={`nav-item w-full ${collapsed ? 'justify-center px-0' : ''}`}><CircleHelp size={17} />{!collapsed && <span>Help center</span>}</button>
        <button onClick={onToggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} className={`nav-item w-full ${collapsed ? 'justify-center px-0' : ''}`}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}{!collapsed && <span className="flex-1 text-left">{theme === 'light' ? 'Dark appearance' : 'Light appearance'}</span>}</button>
        <button onClick={onSignOut} title={collapsed ? 'Sign out' : undefined} className={`nav-item w-full ${collapsed ? 'justify-center px-0' : ''}`}><LogOut size={17} />{!collapsed && <span>Sign out</span>}</button>
        {!collapsed && <button onClick={onToggleCollapse} className="hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-[10px] font-medium text-slate-500 transition hover:bg-white/[0.05] hover:text-slate-300 lg:flex"><PanelLeftClose size={14} />Collapse sidebar</button>}
      </div>
      {role === 'admin' && !collapsed && <div className="mx-4 mb-4 shrink-0 rounded-xl border border-white/[0.08] bg-white/[0.04] p-3">
        <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-semibold text-slate-200">Support plan</span><span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[8px] font-semibold text-emerald-300">PRO</span></div>
        <div className="mb-2 h-1 rounded-full bg-white/10"><div className="h-full w-[72%] rounded-full bg-gradient-to-r from-blue-500 to-violet-400" /></div>
        <p className="text-[9px] text-slate-400">72% of monthly ticket capacity</p>
      </div>}
    </aside>
  )
}
