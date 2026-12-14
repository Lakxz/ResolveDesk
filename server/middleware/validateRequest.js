import { validationResult } from 'express-validator'
import AppError from '../utils/AppError.js'

export function validateRequest(req, res, next) {
  const result = validationResult(req)
  if (result.isEmpty()) return next()
  const errors = result.array().map(({ path, msg }) => ({ field: path, message: msg }))
  return next(new AppError('Please correct the highlighted fields.', 400, errors))
}
