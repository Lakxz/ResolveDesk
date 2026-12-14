import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(currentDirectory, '../.env') })

export function getClientOrigin() {
  const configuredOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
  return new URL(configuredOrigin).origin
}

export function assertRequiredEnv() {
  const missing = []
  const mongoUri = process.env.MONGO_URI
  const jwtSecret = process.env.JWT_SECRET

  if (!mongoUri || mongoUri === 'your_mongodb_connection_string') missing.push('MONGO_URI')
  if (!jwtSecret || jwtSecret.startsWith('replace_with_') || jwtSecret.length < 32) missing.push('JWT_SECRET (at least 32 characters)')
  try {
    getClientOrigin()
    getAuthCookieOptions()
  } catch (error) {
    missing.push(error.message)
  }
  if (missing.length) {
    throw new Error(`Missing or placeholder environment variables: ${missing.join(', ')}. Copy server/.env.example to server/.env and configure private values.`)
  }
}

export function getAuthCookieOptions() {
  const production = process.env.NODE_ENV === 'production'
  const sameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase()
  const maxAge = Number(process.env.JWT_COOKIE_MAX_AGE_MS) || 24 * 60 * 60 * 1000

  if (!['strict', 'lax', 'none'].includes(sameSite)) {
    throw new Error('COOKIE_SAME_SITE must be strict, lax, or none.')
  }
  if (sameSite === 'none' && !production) {
    throw new Error('SameSite=None requires NODE_ENV=production and secure cookies.')
  }

  return {
    httpOnly: true,
    secure: production,
    sameSite,
    path: '/api',
    maxAge,
  }
}
