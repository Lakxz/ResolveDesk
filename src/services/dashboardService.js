import apiClient from './apiClient'
import { DEMO_MODE } from './runtimeConfig'

export async function getDashboardStats() {
  if (DEMO_MODE) return null
  const response = await apiClient.get('/dashboard/stats')
  return response.data.data
}

export async function getAdminAnalytics() {
  if (DEMO_MODE) return null
  const response = await apiClient.get('/dashboard/analytics')
  return response.data.data
}
