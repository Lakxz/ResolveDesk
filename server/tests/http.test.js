import { it } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'http-test-secret-that-is-long-enough-42'
process.env.CLIENT_URL = 'http://localhost:5173'

const { default: app } = await import('../app.js')

it('serves a JSON health check without requiring MongoDB credentials', async () => {
  const response = await request(app).get('/api/health').expect(200)
  assert.equal(response.body.success, true)
})

it('returns a consistent JSON 404 response', async () => {
  const response = await request(app).get('/api/not-a-route').expect(404)
  assert.equal(response.body.success, false)
  assert.match(response.body.message, /not found/i)
})

it('rejects state-changing requests from an untrusted browser origin', async () => {
  const response = await request(app)
    .post('/api/auth/logout')
    .set('Origin', 'https://untrusted.example')
    .expect(403)
  assert.equal(response.body.success, false)
})

it('validates sign-in input before attempting database access', async () => {
  const response = await request(app).post('/api/auth/login').send({ email: 'not-an-email' }).expect(400)
  assert.equal(response.body.success, false)
  assert.ok(Array.isArray(response.body.errors))
})
