import { Router } from 'express'
import mongoose from 'mongoose'
import { body, param, query } from 'express-validator'
import {
  assignTicket,
  changeTicketStatus,
  createComment,
  createTicket,
  deleteTicket,
  getTicket,
  listComments,
  listTicketActivity,
  listTickets,
  updateTicket,
} from '../controllers/ticketController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRoles } from '../middleware/roleMiddleware.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../models/Ticket.js'
import AppError from '../utils/AppError.js'

const router = Router()
const ticketIdentifier = param('id').custom((value) => (
  mongoose.isObjectIdOrHexString(value) || /^TKT-\d{4,}$/.test(value)
)).withMessage('Ticket identifier is invalid.')

function requireEditableTicketField(req, res, next) {
  if (!['title', 'description', 'category', 'priority'].some((field) => req.body[field] !== undefined)) {
    return next(new AppError('Provide at least one editable ticket field.', 400))
  }
  return next()
}

router.use(requireAuth)

router.get('/', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('sort').optional().isIn(['newest', 'oldest']),
  query('status').optional().isIn(TICKET_STATUSES),
  query('priority').optional().isIn(TICKET_PRIORITIES),
  query('category').optional().isIn(TICKET_CATEGORIES),
  query('search').optional().trim().isLength({ max: 100 }),
  query('assignedTo').optional().custom((value) => value === 'unassigned' || mongoose.isObjectIdOrHexString(value)),
], validateRequest, listTickets)

router.post('/', requireRoles('user', 'admin'), [
  body('title').trim().isLength({ min: 5, max: 160 }).withMessage('Title must be between 5 and 160 characters.'),
  body('description').trim().isLength({ min: 15, max: 5000 }).withMessage('Description must be between 15 and 5000 characters.'),
  body('category').isIn(TICKET_CATEGORIES).withMessage('Choose a valid ticket category.'),
  body('priority').optional().isIn(TICKET_PRIORITIES).withMessage('Choose a valid priority.'),
], validateRequest, createTicket)

router.get('/:id/comments', ticketIdentifier, validateRequest, listComments)
router.post('/:id/comments', [
  ticketIdentifier,
  body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be between 1 and 2000 characters.'),
], validateRequest, createComment)
router.get('/:id/activity', ticketIdentifier, validateRequest, listTicketActivity)
router.patch('/:id/assign', requireRoles('admin'), [
  ticketIdentifier,
  body('agentId').exists().withMessage('Provide an agent identifier or null to unassign.'),
  body('agentId').optional({ nullable: true }).isMongoId().withMessage('A valid agent identifier is required.'),
], validateRequest, assignTicket)
router.patch('/:id/status', [
  ticketIdentifier,
  body('status').isIn(TICKET_STATUSES).withMessage('Choose a valid ticket status.'),
], validateRequest, changeTicketStatus)
router.get('/:id', ticketIdentifier, validateRequest, getTicket)
router.put('/:id', [
  ticketIdentifier,
  body('title').optional().trim().isLength({ min: 5, max: 160 }).withMessage('Title must be between 5 and 160 characters.'),
  body('description').optional().trim().isLength({ min: 15, max: 5000 }).withMessage('Description must be between 15 and 5000 characters.'),
  body('category').optional().isIn(TICKET_CATEGORIES),
  body('priority').optional().isIn(TICKET_PRIORITIES),
], validateRequest, requireEditableTicketField, updateTicket)
router.delete('/:id', ticketIdentifier, validateRequest, deleteTicket)

export default router
