import { getClientOrigin } from '../config/env.js'
import AppError from '../utils/AppError.js'

const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS'])

export function enforceTrustedOrigin(req, res, next) {
  if (safeMethods.has(req.method) || !req.get('origin')) return next()
  if (req.get('origin') !== getClientOrigin()) {
    return next(new AppError('Request origin is not allowed.', 403))
  }
  return next()
}
