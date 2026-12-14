import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppFeedbackProvider } from './components/ui/AppFeedback'
import { AuthProvider, useAuth } from './context/AuthContext'
import { dashboardPathByRole } from './data/demoAccounts'

const AppLayout = lazy(() => import('./components/layout/AppLayout'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TicketListPage = lazy(() => import('./pages/TicketListPage'))
const CreateTicketPage = lazy(() => import('./pages/CreateTicketPage'))
const TicketDetailPage = lazy(() => import('./pages/TicketDetailPage'))
const DirectoryPage = lazy(() => import('./pages/DirectoryPage'))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))

export default function App() {
  return (
    <AuthProvider>
      <AppFeedbackProvider>
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-canvas text-sm font-medium text-slate-400">Loading ResolveDesk…</div>}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<AppLayout />}>
              <Route index element={<HomeRedirect />} />
              <Route path="/admin/dashboard" element={<RoleRoute roles={['admin']}><DashboardPage role="admin" /></RoleRoute>} />
              <Route path="/agent/dashboard" element={<RoleRoute roles={['agent']}><DashboardPage role="agent" /></RoleRoute>} />
              <Route path="/user/dashboard" element={<RoleRoute roles={['user']}><DashboardPage role="user" /></RoleRoute>} />
              <Route path="/dashboard/admin" element={<LegacyDashboard />} />
              <Route path="/dashboard/agent" element={<LegacyDashboard />} />
              <Route path="/dashboard/user" element={<LegacyDashboard />} />
              <Route path="/tickets" element={<RoleRoute roles={['admin']}><TicketListPage mode="all" /></RoleRoute>} />
              <Route path="/tickets/assign" element={<RoleRoute roles={['admin']}><TicketListPage mode="assign" /></RoleRoute>} />
              <Route path="/tickets/mine" element={<RoleRoute roles={['user']}><TicketListPage mode="mine" /></RoleRoute>} />
              <Route path="/tickets/history" element={<RoleRoute roles={['user']}><TicketListPage mode="history" /></RoleRoute>} />
              <Route path="/tickets/assigned" element={<RoleRoute roles={['agent']}><TicketListPage mode="assigned" /></RoleRoute>} />
              <Route path="/tickets/new" element={<RoleRoute roles={['user', 'admin']}><CreateTicketPage /></RoleRoute>} />
              <Route path="/tickets/:ticketId" element={<RoleRoute roles={['user', 'agent', 'admin']}><TicketDetailPage /></RoleRoute>} />
              <Route path="/agents" element={<RoleRoute roles={['admin']}><DirectoryPage type="agents" /></RoleRoute>} />
              <Route path="/users" element={<RoleRoute roles={['admin']}><DirectoryPage type="users" /></RoleRoute>} />
              <Route path="/analytics" element={<RoleRoute roles={['admin']}><AnalyticsPage /></RoleRoute>} />
              <Route path="/reports" element={<RoleRoute roles={['admin']}><AnalyticsPage /></RoleRoute>} />
              <Route path="/profile" element={<RoleRoute roles={['user', 'agent', 'admin']}><ProfilePage /></RoleRoute>} />
              <Route path="/settings" element={<RoleRoute roles={['admin']}><Navigate to="/profile" replace /></RoleRoute>} />
              <Route path="*" element={<HomeRedirect />} />
            </Route>
          </Routes>
        </Suspense>
      </AppFeedbackProvider>
    </AuthProvider>
  )
}

function HomeRedirect() {
  const { user, loading, authError } = useAuth()
  if (loading) return <AuthLoading />
  if (authError) return <AuthFailure message={authError} />
  return <Navigate to={user ? dashboardPathByRole[user.role] : '/login'} replace />
}

function RoleRoute({ roles, children }) {
  const { user, loading, authError } = useAuth()
  if (loading) return <AuthLoading />
  if (authError) return <AuthFailure message={authError} />
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={dashboardPathByRole[user.role]} replace />
  return children
}

function LegacyDashboard() {
  const { user, loading, authError } = useAuth()
  if (loading) return <AuthLoading />
  if (authError) return <AuthFailure message={authError} />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={dashboardPathByRole[user.role]} replace />
}

function AuthLoading() {
  return <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-slate-400">Checking your session…</div>
}

function AuthFailure({ message }) {
  return <div role="alert" className="mx-auto mt-12 max-w-lg rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{message}</div>
}
