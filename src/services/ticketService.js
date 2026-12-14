import { ticketConversations, tickets as sampleTickets } from '../data/sampleData'
import { getActiveAgents } from '../data/demoDirectory'
import { demoAccounts } from '../data/demoAccounts'
import apiClient from './apiClient'
import { getAvailableAgents } from './userService'
import { DEMO_MODE } from './runtimeConfig'

let demoTickets = sampleTickets.map((ticket) => ({
  ...ticket,
  messages: (ticketConversations[ticket.id] || []).map((message, index) => ({ id: `${ticket.id}-message-${index}`, ...message, time: message.createdAt })),
  activity: createInitialActivity(ticket),
}))
const wait = (ms = 250) => new Promise((resolve) => window.setTimeout(resolve, ms))

function createInitialActivity(ticket) {
  const activity = [{ id: `${ticket.id}-created`, label: `${ticket.requester} created this ticket`, time: ticket.createdAt }]
  if (ticket.assignee && ticket.assignee !== 'Unassigned') {
    activity.push({ id: `${ticket.id}-assigned`, label: `Assigned to ${ticket.assignee}`, time: ticket.createdAt })
  }
  if (ticket.status !== 'Open') {
    activity.push({ id: `${ticket.id}-status`, label: `Status changed to ${ticket.status}`, time: ticket.resolvedAt || ticket.createdAt })
  }
  return activity
}

function copyTicket(ticket) {
  return { ...ticket, messages: [...ticket.messages], activity: [...ticket.activity] }
}

function canViewTicket(ticket, user) {
  if (!user) return false
  if (user.role === 'admin') return true
  const identity = user.demoIdentity ? demoAccounts[user.demoIdentity] : user
  if (user.role === 'agent') return ticket.assignee === identity.name || ticket.assigneeEmail === user.email
  if (user.role === 'user') return ticket.requester === identity.name || ticket.requesterEmail === user.email
  return false
}

function assertAgentCanChange(user, ticket) {
  if (user?.role === 'admin') return
  const identity = user?.demoIdentity ? demoAccounts[user.demoIdentity] : user
  if (user?.role === 'agent' && (ticket.assignee === identity.name || ticket.assigneeEmail === user.email)) return
  throw new Error('You do not have permission to change this ticket.')
}

function mapApiTicket(ticket, comments = [], activity = []) {
  const requester = ticket.createdBy?.name || 'Unknown requester'
  const assignee = ticket.assignedTo?.name || 'Unassigned'
  return {
    id: ticket.ticketId,
    title: ticket.title,
    description: ticket.description,
    category: ticket.category,
    priority: ticket.priority,
    status: ticket.status,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    resolvedAt: ticket.resolvedAt,
    requester,
    requesterEmail: ticket.createdBy?.email || '',
    assignee,
    assigneeEmail: ticket.assignedTo?.email || '',
    initials: requester.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
    color: 'bg-sky-100 text-sky-700',
    comments: comments.length,
    messages: comments.map((comment) => ({
      id: comment.id || comment._id,
      author: comment.author?.name || 'Workspace member',
      role: comment.author?.role || 'user',
      body: comment.message,
      createdAt: comment.createdAt,
      time: comment.createdAt,
    })),
    activity: activity.map((entry) => ({
      id: entry.id || entry._id,
      label: activityLabel(entry),
      time: entry.createdAt,
    })),
  }
}

function activityLabel(entry) {
  const actor = entry.performedBy?.name || 'A workspace member'
  if (entry.action === 'created') return `${actor} created this ticket`
  if (entry.action === 'assigned') return `Assigned to ${entry.newValue || 'an agent'}`
  if (entry.action === 'status_changed') return `${actor} changed the status to ${entry.newValue}`
  if (entry.action === 'commented') return `${actor} added a comment`
  if (entry.action === 'updated') return `${actor} updated ticket details`
  return `${actor} updated this ticket`
}

function getApiTicket(response) {
  return response.data.data.ticket
}

export async function getTickets({ user } = {}) {
  if (!DEMO_MODE) {
    const response = await apiClient.get('/tickets', { params: { limit: 100 } })
    return response.data.data.tickets.map((ticket) => mapApiTicket(ticket))
  }
  if (!user) throw new Error('A signed-in user is required to load tickets.')
  await wait()
  return demoTickets.filter((ticket) => canViewTicket(ticket, user)).map(copyTicket)
}

export async function getTicketById(id, { user } = {}) {
  if (!DEMO_MODE) {
    const response = await apiClient.get(`/tickets/${id}`)
    const ticket = getApiTicket(response)
    const [commentsResponse, activityResponse] = await Promise.all([
      apiClient.get(`/tickets/${id}/comments`),
      apiClient.get(`/tickets/${id}/activity`),
    ])
    return mapApiTicket(ticket, commentsResponse.data.data.comments, activityResponse.data.data.activity)
  }
  if (!user) throw new Error('A signed-in user is required to load a ticket.')
  await wait(180)
  const ticket = demoTickets.find((item) => item.id === id)
  return ticket && canViewTicket(ticket, user) ? copyTicket(ticket) : null
}

export async function createTicket(payload, { user } = {}) {
  if (!DEMO_MODE) {
    const response = await apiClient.post('/tickets', payload)
    return mapApiTicket(getApiTicket(response))
  }
  if (!user || !['admin', 'user'].includes(user.role)) throw new Error('You do not have permission to create tickets.')
  await wait(350)
  const nextId = Math.max(...demoTickets.map((ticket) => Number(ticket.id.slice(3)))) + 1
  const ticket = {
    ...payload,
    id: `RD-${nextId}`,
    status: 'Open',
    createdAt: new Date().toISOString(),
    assignee: 'Unassigned',
    requester: user.name,
    requesterEmail: user.email,
    initials: user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
    color: user.role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700',
    comments: 0,
    messages: [],
    activity: [{ id: `${nextId}-created`, label: `${user.name} created this ticket`, time: new Date().toISOString() }],
  }
  demoTickets = [ticket, ...demoTickets]
  return copyTicket(ticket)
}

export async function updateTicketStatus(id, status, { user } = {}) {
  if (!['Open', 'In Progress', 'Resolved'].includes(status)) throw new Error('Choose a valid ticket status.')
  if (!DEMO_MODE) {
    await apiClient.patch(`/tickets/${id}/status`, { status })
    return getTicketById(id, { user })
  }
  await wait(120)
  const ticket = demoTickets.find((item) => item.id === id)
  if (!ticket) throw new Error(`Ticket ${id} was not found.`)
  assertAgentCanChange(user, ticket)
  ticket.status = status
  ticket.updatedAt = new Date().toISOString()
  if (status === 'Resolved') ticket.resolvedAt = ticket.updatedAt
  ticket.activity.push({ id: `${id}-status-${Date.now()}`, label: `${user.name} changed the status to ${status}`, time: ticket.updatedAt })
  return copyTicket(ticket)
}

export async function updateTicketAssignment(id, assignee, { user } = {}) {
  if (!DEMO_MODE) {
    if (user?.role !== 'admin') throw new Error('Only administrators can assign tickets.')
    let agentId = null
    if (assignee !== 'Unassigned') {
      const agents = await getAvailableAgents()
      const agent = agents.find((item) => item.id === assignee || item.name === assignee || item.email === assignee)
      if (!agent) throw new Error('Choose an active support agent.')
      agentId = agent.id
    }
    await apiClient.patch(`/tickets/${id}/assign`, { agentId })
    return getTicketById(id, { user })
  }
  if (user?.role !== 'admin') throw new Error('Only administrators can assign tickets.')
  if (!['Unassigned', ...getActiveAgents().map((agent) => agent.name)].includes(assignee)) throw new Error('Choose an active support agent.')
  await wait(120)
  const ticket = demoTickets.find((item) => item.id === id)
  if (!ticket) throw new Error(`Ticket ${id} was not found.`)
  ticket.assignee = assignee
  ticket.assigneeEmail = getActiveAgents().find((agent) => agent.name === assignee)?.email || ''
  ticket.updatedAt = new Date().toISOString()
  ticket.activity.push({ id: `${id}-assigned-${Date.now()}`, label: assignee === 'Unassigned' ? 'Assignment removed' : `Assigned to ${assignee}`, time: ticket.updatedAt })
  return copyTicket(ticket)
}

export async function addTicketComment(id, body, { user } = {}) {
  const message = String(body || '').trim()
  if (message.length < 2) throw new Error('Write a comment before posting.')
  if (!DEMO_MODE) {
    await apiClient.post(`/tickets/${id}/comments`, { message })
    return getTicketById(id, { user })
  }
  await wait(120)
  const ticket = demoTickets.find((item) => item.id === id)
  if (!ticket || !canViewTicket(ticket, user)) throw new Error('You do not have permission to comment on this ticket.')
  const createdAt = new Date().toISOString()
  ticket.messages.push({ id: `${id}-message-${Date.now()}`, author: user.name, role: user.role, body: message, createdAt, time: createdAt })
  ticket.comments += 1
  ticket.activity.push({ id: `${id}-comment-${Date.now()}`, label: `${user.name} added a comment`, time: createdAt })
  return copyTicket(ticket)
}

export { DEMO_MODE }
