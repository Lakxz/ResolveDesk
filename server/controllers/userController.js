import Ticket from '../models/Ticket.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { toUserDTO } from '../services/authService.js'

export const listUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 50
  const filters = {}
  if (req.query.role) filters.role = req.query.role
  if (req.query.isActive !== undefined) filters.isActive = req.query.isActive === 'true'
  if (req.query.search) {
    const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filters.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
    ]
  }
  const [users, total, ticketCounts] = await Promise.all([
    User.find(filters).sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filters),
    Ticket.aggregate([{
      $group: {
        _id: req.query.role === 'agent' ? '$assignedTo' : '$createdBy',
        count: { $sum: 1 },
      },
    }]),
  ])
  const countsByUserId = new Map(ticketCounts.map((entry) => [entry._id?.toString(), entry.count]))
  res.status(200).json({
    success: true,
    data: {
      users: users.map((user) => ({ ...toUserDTO(user), tickets: countsByUserId.get(user._id.toString()) || 0 })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  })
})

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new AppError('User not found.', 404)
  res.status(200).json({ success: true, data: { user: toUserDTO(user) } })
})

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new AppError('User not found.', 404)
  if (user._id.equals(req.user._id) && req.body.role !== 'admin') {
    throw new AppError('You cannot remove your own administrator role.', 400)
  }

  if (user.role === 'admin' && user.isActive && req.body.role !== 'admin') {
    const activeAdmins = await User.countDocuments({ role: 'admin', isActive: true })
    if (activeAdmins <= 1) throw new AppError('The last active administrator cannot be demoted.', 409)
  }
  user.role = req.body.role
  await user.save()
  res.status(200).json({
    success: true,
    message: 'User role updated.',
    data: { user: toUserDTO(user) },
  })
})

export const updateUserActiveStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new AppError('User not found.', 404)
  if (user._id.equals(req.user._id) && !req.body.isActive) {
    throw new AppError('You cannot deactivate your own administrator account.', 400)
  }

  if (user.role === 'admin' && user.isActive && !req.body.isActive) {
    const activeAdmins = await User.countDocuments({ role: 'admin', isActive: true })
    if (activeAdmins <= 1) throw new AppError('The last active administrator cannot be deactivated.', 409)
  }
  user.isActive = req.body.isActive
  await user.save()
  res.status(200).json({
    success: true,
    message: user.isActive ? 'Account activated.' : 'Account deactivated.',
    data: { user: toUserDTO(user) },
  })
})

