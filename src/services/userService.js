import apiClient from './apiClient'
import { getActiveAgents, getDirectoryPeople, updateDirectoryPerson } from '../data/demoDirectory'
import { DEMO_MODE } from './runtimeConfig'

function roleLabel(role) {
  return role === 'admin' ? 'Administrator' : role === 'agent' ? 'Support Agent' : 'User / Employee'
}

function toDirectoryPerson(person) {
  return {
    ...person,
    id: person.id || person._id,
    role: roleLabel(person.role),
    accessRole: person.role,
    active: person.isActive ?? person.active ?? true,
    department: person.department || '',
    tickets: person.tickets || 0,
    initials: person.initials || person.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
    color: person.color || (person.role === 'agent' ? 'bg-emerald-100 text-emerald-700' : person.role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'),
  }
}

export async function getManagedPeople(type) {
  if (DEMO_MODE) return getDirectoryPeople(type)
  const role = type === 'agents' ? 'agent' : 'user'
  const response = await apiClient.get('/users', { params: { role, limit: 100 } })
  return response.data.data.users.map(toDirectoryPerson)
}

export async function getAvailableAgents() {
  if (DEMO_MODE) {
    return getActiveAgents().map((agent) => ({ ...agent, id: agent.name }))
  }
  const response = await apiClient.get('/users', { params: { role: 'agent', isActive: true, limit: 100 } })
  return response.data.data.users.map((agent) => ({
    id: agent.id,
    name: agent.name,
    email: agent.email,
  }))
}

export async function updateManagedPerson(type, person, updates) {
  if (DEMO_MODE) {
    return updateDirectoryPerson(type, person.email, updates)
  }
  let response
  if (updates.accessRole !== undefined) {
    response = await apiClient.patch(`/users/${person.id}/role`, { role: updates.accessRole })
  } else if (updates.active !== undefined) {
    response = await apiClient.patch(`/users/${person.id}/active`, { isActive: updates.active })
  } else {
    return person
  }
  return { ...toDirectoryPerson(response.data.data.user), tickets: person.tickets }
}
