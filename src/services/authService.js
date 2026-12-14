import apiClient from './apiClient'

function getUser(response) {
  return response.data.data.user
}

export async function login(credentials) {
  return getUser(await apiClient.post('/auth/login', credentials))
}

export async function register(details) {
  return getUser(await apiClient.post('/auth/register', details))
}

export async function logout() {
  await apiClient.post('/auth/logout')
}

export async function getCurrentUser() {
  return getUser(await apiClient.get('/auth/me'))
}

export async function updateCurrentUser(details) {
  return getUser(await apiClient.patch('/auth/me', details))
}
