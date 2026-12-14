import { Router } from 'express'
import { getAnalytics, getDashboardStats } from '../controllers/dashboardController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRoles } from '../middleware/roleMiddleware.js'

const router = Router()
router.use(requireAuth)
router.get('/stats', getDashboardStats)
router.get('/analytics', requireRoles('admin'), getAnalytics)

export default router
