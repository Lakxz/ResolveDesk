import { getAuthCookieOptions } from '../config/env.js'
import { authenticateUser, createAuthToken, registerPublicUser, toUserDTO } from '../services/authService.js'
import AppError from '../utils/AppError.js'
import asyncHandler from '../utils/asyncHandler.js'

function attachSession(res, user) {
  res.cookie('resolvedesk_token', createAuthToken(user), getAuthCookieOptions())
}

export const register = asyncHandler(async (req, res) => {
  const user = await registerPublicUser(req.body)
  attachSession(res, user)
  res.status(201).json({
    success: true,
    message: 'Your account has been created.',
    data: { user: toUserDTO(user) },
  })
})

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.body)
  attachSession(res, user)
  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: { user: toUserDTO(user) },
  })
})

export const logout = (req, res) => {
  const cookieOptions = getAuthCookieOptions()
  delete cookieOptions.maxAge
  res.clearCookie('resolvedesk_token', cookieOptions)
  res.status(200).json({ success: true, message: 'Signed out successfully.' })
}

export const currentUser = (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: toUserDTO(req.user) },
  })
}

export const updateCurrentUser = asyncHandler(async (req, res) => {
  const body = req.body || {}
  const updates = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.email !== undefined) updates.email = body.email.toLowerCase()
  if (!Object.keys(updates).length) throw new AppError('Provide a name or email to update.', 400)

  Object.assign(req.user, updates)
  await req.user.save()
  res.status(200).json({
    success: true,
    message: 'Profile updated.',
    data: { user: toUserDTO(req.user) },
  })
})
