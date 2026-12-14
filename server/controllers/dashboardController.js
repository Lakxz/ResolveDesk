import ActivityLog from '../models/ActivityLog.js'
import Ticket from '../models/Ticket.js'
import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'

function startOfWeek() {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  const weekday = date.getUTCDay()
  date.setUTCDate(date.getUTCDate() - ((weekday + 6) % 7))
  return date
}

export const getDashboardStats = asyncHandler(async (req, res) => {
  const { role, _id: userId } = req.user
  const owned = role === 'user' ? { createdBy: userId } : role === 'agent' ? { assignedTo: userId } : {}
  const baseCounts = [
    Ticket.countDocuments(owned),
    Ticket.countDocuments({ ...owned, status: 'Open' }),
    Ticket.countDocuments({ ...owned, status: 'In Progress' }),
    Ticket.countDocuments({ ...owned, status: 'Resolved' }),
  ]
  const [totalTickets, openTickets, inProgressTickets, resolvedTickets] = await Promise.all(baseCounts)

  let data
  if (role === 'admin') {
    const [totalUsers, activeAgents] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'agent', isActive: true }),
    ])
    data = { totalTickets, openTickets, inProgressTickets, resolvedTickets, totalUsers, activeAgents }
  } else if (role === 'agent') {
    const resolvedThisWeek = await Ticket.countDocuments({
      assignedTo: userId,
      status: 'Resolved',
      resolvedAt: { $gte: startOfWeek() },
    })
    data = {
      assignedToMe: totalTickets,
      newAssignments: openTickets,
      inProgress: inProgressTickets,
      resolvedThisWeek,
    }
  } else {
    data = { totalTickets, openTickets, inProgress: inProgressTickets, resolvedTickets }
  }
  res.status(200).json({ success: true, data })
})

export const getAnalytics = asyncHandler(async (req, res) => {
  const [statusDistribution, priorityDistribution, activeAgents, recentActivity, totalTickets, resolvedTickets, unassignedTickets, workloadGroups] = await Promise.all([
    Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Ticket.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    User.find({ role: 'agent', isActive: true }).select('name email'),
    ActivityLog.find().populate('performedBy', 'name role').sort({ createdAt: -1 }).limit(10),
    Ticket.countDocuments(),
    Ticket.countDocuments({ status: 'Resolved' }),
    Ticket.countDocuments({ assignedTo: null, status: { $nin: ['Resolved', 'Closed'] } }),
    Ticket.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      { $group: { _id: { agent: '$assignedTo', status: '$status' }, count: { $sum: 1 } } },
    ]),
  ])
  const workloadByAgent = new Map()
  for (const entry of workloadGroups) {
    const agentId = entry._id.agent.toString()
    const workload = workloadByAgent.get(agentId) || { assigned: 0, open: 0, inProgress: 0, resolved: 0 }
    workload.assigned += entry.count
    if (entry._id.status === 'Open') workload.open = entry.count
    if (entry._id.status === 'In Progress') workload.inProgress = entry.count
    if (entry._id.status === 'Resolved') workload.resolved = entry.count
    workloadByAgent.set(agentId, workload)
  }
  const agentWorkload = activeAgents.map((agent) => ({
    agent: { id: agent._id.toString(), name: agent.name },
    ...(workloadByAgent.get(agent._id.toString()) || { assigned: 0, open: 0, inProgress: 0, resolved: 0 }),
  }))
  res.status(200).json({
    success: true,
    data: {
      totalTickets,
      resolvedTickets,
      unassignedTickets,
      activeAgents: activeAgents.length,
      statusDistribution,
      priorityDistribution,
      agentWorkload,
      recentActivity,
    },
  })
})
