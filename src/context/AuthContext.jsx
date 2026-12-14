import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { demoAccounts } from '../data/demoAccounts'
import { getCurrentUser, login as authenticate, logout as endSession, register as createAccount, updateCurrentUser } from '../services/authService'
import { DEMO_MODE } from '../services/runtimeConfig'

const AuthContext = createContext(null)
const SESSION_KEY = 'resolvedesk-demo-session'
const roleLabels = { admin: 'Administrator', agent: 'Support Agent', user: 'User / Employee' }

function decorateUser(user) {
  if (!user) return null
  const roleLabel = user.roleLabel || roleLabels[user.role]
  return {
    ...user,
    roleLabel,
    title: user.title || roleLabel,
    department: user.department || '',
  }
}

function readSession() {
  try {
    const stored = localStorage.getItem(SESSION_KEY)
    if (!stored) return null
    const session = JSON.parse(stored)
    return session && ['admin', 'agent', 'user'].includes(session.role) ? session : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => DEMO_MODE ? readSession() : null)
  const [loading, setLoading] = useState(!DEMO_MODE)
  const [authError, setAuthError] = useState('')

  const refreshSession = useCallback(async () => {
    if (DEMO_MODE) return null
    setLoading(true)
    setAuthError('')
    try {
      const currentUser = decorateUser(await getCurrentUser())
      setUser(currentUser)
      return currentUser
    } catch (error) {
      setUser(null)
      if (error.response?.status !== 401) {
        setAuthError('Could not verify your session with the API. Check the server connection and try again.')
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!DEMO_MODE) refreshSession()
  }, [refreshSession])

  const saveSession = useCallback((session) => {
    setUser(session)
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  }, [])

  const login = useCallback(async ({ email, password, role }) => {
    setAuthError('')
    if (!DEMO_MODE) {
      const sessionUser = decorateUser(await authenticate({ email, password }))
      setUser(sessionUser)
      return sessionUser
    }
    const account = demoAccounts[role]
    if (!account) throw new Error('Choose a supported demo role.')
    const normalizedEmail = (email || account.email).trim().toLowerCase()
    const isDemoIdentity = normalizedEmail === account.email
    const displayName = isDemoIdentity ? account.name : normalizedEmail.split('@')[0]
    return saveSession({ ...account, name: displayName, email: normalizedEmail, demoIdentity: isDemoIdentity ? role : null })
  }, [saveSession])

  const register = useCallback(async ({ name, email, password }) => {
    if (!DEMO_MODE) {
      const sessionUser = decorateUser(await createAccount({ name, email, password }))
      setUser(sessionUser)
      return sessionUser
    }
    return saveSession({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'user',
      roleLabel: 'User / Employee',
      title: 'Employee',
      department: '',
      demoIdentity: null,
    })
  }, [saveSession])

  const updateProfile = useCallback(async ({ name, email }) => {
    if (!user) throw new Error('You must be signed in to update your profile.')
    const details = { name: name.trim(), email: email.trim().toLowerCase() }
    if (!DEMO_MODE) {
      const updatedUser = decorateUser(await updateCurrentUser(details))
      setUser(updatedUser)
      return updatedUser
    }
    return saveSession({ ...user, ...details })
  }, [saveSession, user])

  const logout = useCallback(async () => {
    if (!DEMO_MODE) await endSession()
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    refreshSession,
    login,
    register,
    updateProfile,
    logout,
  }), [user, loading, authError, refreshSession, login, register, updateProfile, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
