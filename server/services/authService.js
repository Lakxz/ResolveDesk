import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'

export function toUserDTO(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  }
}

export async function registerPublicUser({ name, email, password }) {
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: 'user',
  })
  return user
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Email or password is incorrect.', 401)
  }
  if (!user.isActive) throw new AppError('This account is deactivated. Please contact an administrator.', 403)
  return user
}

export function createAuthToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.')
  }
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  })
}
