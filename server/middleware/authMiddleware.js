import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import asyncHandler from '../utils/asyncHandler.js'

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.resolvedesk_token
  if (!token) throw new AppError('Authentication is required.', 401)

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new AppError('Your session is invalid or has expired. Please sign in again.', 401)
  }

  const user = await User.findById(payload.sub)
  if (!user || !user.isActive) throw new AppError('This account is unavailable. Please contact an administrator.', 401)
  req.user = user
  next()
})
