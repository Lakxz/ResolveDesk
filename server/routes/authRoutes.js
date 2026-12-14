import { Router } from 'express'
import { body } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import { currentUser, login, logout, register, updateCurrentUser } from '../controllers/authController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validateRequest } from '../middleware/validateRequest.js'

const router = Router()
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Try again later.' },
})

router.post('/register', authRateLimit, [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isString().isLength({ min: 8, max: 72 }).custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Password must be between 8 and 72 characters and no more than 72 bytes.'),
], validateRequest, register)

router.post('/login', authRateLimit, [
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required.'),
], validateRequest, login)

router.post('/logout', logout)
router.get('/me', requireAuth, currentUser)
router.patch('/me', requireAuth, [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  body('email').optional().trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
], validateRequest, updateCurrentUser)

export default router
