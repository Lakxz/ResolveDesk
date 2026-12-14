import ActivityLog from '../models/ActivityLog.js'
import Comment from '../models/Comment.js'
import Ticket from '../models/Ticket.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { nextTicketId } from '../utils/ticketId.js'
import { findTicketByIdentifier, requireTicketAccess } from '../services/ticketAccess.js'

const ticketPopulate = [
  { path: 'createdBy', select: 'name email role' },
  { path: 'assignedTo', select: 'name email role' },
]

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function getTicketFilters(query, user) {
  const filters = {}
  if (user.role === 'user') filters.createdBy = user._id
  if (user.role === 'agent') filters.assignedTo = user._id
  if (query.status) filters.status = query.status
  if (query.priority) filters.priority = query.priority
  if (query.category) filters.category = query.category
  if (user.role === 'admin' && query.assignedTo) {
    filters.assignedTo = query.assignedTo === 'unassigned' ? null : query.assignedTo
  }
  if (query.search) {
    const search = escapeRegex(query.search)
    filters.$or = [
      { ticketId: { $regex: search, $options: 'i' } },
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ]
  }
  return filters
}

export const listTickets = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const sort = req.query.sort === 'oldest' ? 1 : -1
  const filters = getTicketFilters(req.query, req.user)
  const [tickets, total] = await Promise.all([
    Ticket.find(filters)
      .populate(ticketPopulate)
      .sort({ createdAt: sort, _id: sort })
      .skip((page - 1) * limit)
      .limit(limit),
    Ticket.countDocuments(filters),
  ])
  res.status(200).json({
    success: true,
    data: {
      tickets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  })
})

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.create({
    ticketId: await nextTicketId(),
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    priority: req.body.priority,
    createdBy: req.user._id,
    status: 'Open',
  })
  await ActivityLog.create({
    ticket: ticket._id,
    performedBy: req.user._id,
    action: 'created',
    newValue: 'Ticket created',
  })
  await ticket.populate(ticketPopulate)
  res.status(201).json({
    success: true,
    message: 'Ticket created.',
    data: { ticket },
  })
})

export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  const populatedTicket = await Ticket.findById(ticket._id).populate(ticketPopulate)
  res.status(200).json({ success: true, data: { ticket: populatedTicket } })
})

export const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  if (req.user.role === 'agent') {
    throw new AppError('Agents update ticket status and comments, not ticket content.', 403)
  }
  if (req.user.role === 'user' && ticket.status !== 'Open') {
    throw new AppError('Only open tickets can be edited by their creator.', 403)
  }

  const allowedFields = ['title', 'description', 'category', 'priority']
  const changes = {}
  for (const field of allowedFields) {
    if (req.body[field] !== undefined && req.body[field] !== ticket[field]) {
      changes[field] = { from: ticket[field], to: req.body[field] }
      ticket[field] = req.body[field]
    }
  }
  if (Object.keys(changes).length) {
    await ticket.save()
    await ActivityLog.create({
      ticket: ticket._id,
      performedBy: req.user._id,
      action: 'updated',
      oldValue: JSON.stringify(Object.fromEntries(Object.entries(changes).map(([field, value]) => [field, value.from]))).slice(0, 500),
      newValue: JSON.stringify(Object.fromEntries(Object.entries(changes).map(([field, value]) => [field, value.to]))).slice(0, 500),
    })
  }
  await ticket.populate(ticketPopulate)
  res.status(200).json({
    success: true,
    message: 'Ticket updated.',
    data: { ticket },
  })
})

export const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  if (req.user.role !== 'admin' && !(req.user.role === 'user' && ticket.status === 'Open')) {
    throw new AppError('Only administrators or the creator of an open ticket can delete it.', 403)
  }
  await Promise.all([
    Comment.deleteMany({ ticket: ticket._id }),
    ActivityLog.deleteMany({ ticket: ticket._id }),
    Ticket.deleteOne({ _id: ticket._id }),
  ])
  res.status(200).json({ success: true, message: 'Ticket deleted.' })
})

export const changeTicketStatus = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  if (!['admin', 'agent'].includes(req.user.role)) {
    throw new AppError('Only support agents and administrators can change ticket status.', 403)
  }
  if (req.user.role === 'agent' && ticket.assignedTo?.toString() !== req.user._id.toString()) {
    throw new AppError('Agents can update only tickets assigned to them.', 403)
  }
  if (req.user.role === 'agent' && req.body.status === 'Closed') {
    throw new AppError('Only an administrator can close a ticket.', 403)
  }

  const previousStatus = ticket.status
  ticket.status = req.body.status
  if (previousStatus !== ticket.status) {
    ticket.resolvedAt = ['Resolved', 'Closed'].includes(ticket.status) ? new Date() : null
  }
  await ticket.save()
  if (previousStatus !== ticket.status) {
    await ActivityLog.create({
      ticket: ticket._id,
      performedBy: req.user._id,
      action: 'status_changed',
      oldValue: previousStatus,
      newValue: ticket.status,
    })
  }
  await ticket.populate(ticketPopulate)
  res.status(200).json({
    success: true,
    message: 'Ticket status updated.',
    data: { ticket },
  })
})

export const assignTicket = asyncHandler(async (req, res) => {
  const ticket = await findTicketByIdentifier(req.params.id)
  const previousAgent = ticket.assignedTo
    ? await User.findById(ticket.assignedTo).select('name email')
    : null
  const agent = req.body.agentId
    ? await User.findOne({ _id: req.body.agentId, role: 'agent', isActive: true })
    : null
  if (req.body.agentId && !agent) throw new AppError('Select an active support agent.', 400)
  ticket.assignedTo = agent?._id || null
  await ticket.save()
  await ActivityLog.create({
    ticket: ticket._id,
    performedBy: req.user._id,
    action: 'assigned',
    oldValue: previousAgent?.name || 'Unassigned',
    newValue: agent?.name || 'Unassigned',
  })
  await ticket.populate(ticketPopulate)
  res.status(200).json({
    success: true,
    message: 'Ticket assigned.',
    data: { ticket },
  })
})

export const listComments = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  const comments = await Comment.find({ ticket: ticket._id })
    .populate('author', 'name email role')
    .sort({ createdAt: 1, _id: 1 })
  res.status(200).json({ success: true, data: { comments } })
})

export const createComment = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  const comment = await Comment.create({
    ticket: ticket._id,
    author: req.user._id,
    message: req.body.message,
  })
  await ActivityLog.create({
    ticket: ticket._id,
    performedBy: req.user._id,
    action: 'commented',
    newValue: 'Added a comment',
  })
  await comment.populate('author', 'name email role')
  res.status(201).json({
    success: true,
    message: 'Comment added.',
    data: { comment },
  })
})

export const listTicketActivity = asyncHandler(async (req, res) => {
  const ticket = await requireTicketAccess(req.params.id, req.user)
  const activity = await ActivityLog.find({ ticket: ticket._id })
    .populate('performedBy', 'name email role')
    .sort({ createdAt: 1, _id: 1 })
  res.status(200).json({ success: true, data: { activity } })
})

