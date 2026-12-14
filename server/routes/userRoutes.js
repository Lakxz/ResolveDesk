import { Router } from 'express'
import mongoose from 'mongoose'
import { body, param, query } from 'express-validator'
import { getUser, listUsers, updateUserActiveStatus, updateUserRole } from '../controllers/userController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRoles } from '../middleware/roleMiddleware.js'
import { validateRequest } from '../middleware/validateRequest.js'

const router = Router()
router.use(requireAuth, requireRoles('admin'))

router.get('/', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('role').optional().isIn(['user', 'agent', 'admin']),
  query('isActive').optional().isIn(['true', 'false']),
  query('search').optional().trim().isLength({ max: 100 }),
], validateRequest, listUsers)

router.get('/:id', param('id').isMongoId(), validateRequest, getUser)
router.patch('/:id/role', [
  param('id').isMongoId(),
  body('role').isIn(['user', 'agent', 'admin']).withMessage('Choose a valid account role.'),
], validateRequest, updateUserRole)
router.patch('/:id/active', [
  param('id').isMongoId(),
  body('isActive').isBoolean().withMessage('isActive must be true or false.').toBoolean(),
], validateRequest, updateUserActiveStatus)

export default router
