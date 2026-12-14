import { after, before, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import request from 'supertest'
import { MongoMemoryServer } from 'mongodb-memory-server'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'unit-test-secret-that-is-long-enough-42'
process.env.JWT_EXPIRES_IN = '1d'
process.env.CLIENT_URL = 'http://localhost:5173'

let app
let User
let database
let mongo
let admin
let agent
let requester
let otherUser
let adminSession
let agentSession
let requesterSession
let otherUserSession
let ticketId
let ticketMongoId

describe('ResolveDesk API', () => {
  before(async () => {
    mongo = await MongoMemoryServer.create()
    process.env.MONGO_URI = mongo.getUri()
    const [{ default: importedApp }, db, userModel] = await Promise.all([
      import('../app.js'),
      import('../config/db.js'),
      import('../models/User.js'),
    ])
    app = importedApp
    database = db
    User = userModel.default
    await database.connectDB()
    ;[admin, agent, requester, otherUser] = await Promise.all([
      User.create({ name: 'Root Admin', email: 'admin@resolve.test', password: 'secure-password-1', role: 'admin' }),
      User.create({ name: 'Support Agent', email: 'agent@resolve.test', password: 'secure-password-2', role: 'agent' }),
      User.create({ name: 'Taylor User', email: 'user@resolve.test', password: 'secure-password-3', role: 'user' }),
      User.create({ name: 'Other User', email: 'other@resolve.test', password: 'secure-password-4', role: 'user' }),
    ])
    adminSession = request.agent(app)
    agentSession = request.agent(app)
    requesterSession = request.agent(app)
    otherUserSession = request.agent(app)
    await Promise.all([
      adminSession.post('/api/auth/login').send({ email: admin.email, password: 'secure-password-1' }).expect(200),
      agentSession.post('/api/auth/login').send({ email: agent.email, password: 'secure-password-2' }).expect(200),
      requesterSession.post('/api/auth/login').send({ email: requester.email, password: 'secure-password-3' }).expect(200),
      otherUserSession.post('/api/auth/login').send({ email: otherUser.email, password: 'secure-password-4' }).expect(200),
    ])
  })

  after(async () => {
    if (database) await database.disconnectDB()
    if (mongo) await mongo.stop()
  })

  it('exposes health and requires a valid session for protected routes', async () => {
    await request(app).get('/api/health').expect(200)
    const response = await request(app).get('/api/tickets').expect(401)
    assert.equal(response.body.success, false)
  })

  it('always registers a public account as a user and returns an HTTP-only cookie', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Public Registrant',
      email: 'public@resolve.test',
      password: 'public-password-1',
      role: 'admin',
    }).expect(201)

    assert.equal(response.body.data.user.role, 'user')
    assert.match(response.headers['set-cookie'][0], /HttpOnly/i)
    assert.match(response.headers['set-cookie'][0], /Path=\/api/i)
    assert.equal(await User.countDocuments({ email: 'public@resolve.test', role: 'admin' }), 0)
    const storedUser = await User.findOne({ email: 'public@resolve.test' }).select('+password')
    assert.notEqual(storedUser.password, 'public-password-1')
  })

  it('rejects invalid credentials without disclosing which field was incorrect', async () => {
    const response = await request(app).post('/api/auth/login')
      .send({ email: requester.email, password: 'incorrect-password' })
      .expect(401)
    assert.equal(response.body.message, 'Email or password is incorrect.')
  })

  it('clears the authenticated session on logout', async () => {
    const session = request.agent(app)
    await session.post('/api/auth/login')
      .send({ email: requester.email, password: 'secure-password-3' })
      .expect(200)
    await session.get('/api/auth/me').expect(200)
    await session.post('/api/auth/logout').expect(200)
    await session.get('/api/auth/me').expect(401)
  })

  it('creates tickets for the session owner and ignores caller-supplied privileged fields', async () => {
    const response = await requesterSession.post('/api/tickets').send({
      title: 'Cannot access project files',
      description: 'Project files return an access denied error from my workstation.',
      category: 'Software',
      priority: 'High',
      status: 'Resolved',
      createdBy: admin._id.toString(),
      assignedTo: agent._id.toString(),
    }).expect(201)

    assert.equal(response.body.data.ticket.createdBy.id, requester._id.toString())
    assert.equal(response.body.data.ticket.assignedTo, null)
    assert.equal(response.body.data.ticket.status, 'Open')
    assert.match(response.body.data.ticket.ticketId, /^TKT-\d+$/)
    ticketId = response.body.data.ticket.ticketId
    ticketMongoId = response.body.data.ticket._id
  })

  it('isolates tickets by owner and returns not found for unauthorized ticket access', async () => {
    const requesterTickets = await requesterSession.get('/api/tickets').expect(200)
    const otherTickets = await otherUserSession.get('/api/tickets').expect(200)
    assert.equal(requesterTickets.body.data.tickets.length, 1)
    assert.equal(otherTickets.body.data.tickets.length, 0)
    await otherUserSession.get(`/api/tickets/${ticketId}`).expect(404)
    await otherUserSession.post(`/api/tickets/${ticketId}/comments`)
      .send({ message: 'Should not be visible' })
      .expect(404)
  })

  it('allows admins to assign tickets and assigned agents to change status and comment', async () => {
    await adminSession.patch(`/api/tickets/${ticketMongoId}/assign`).send({}).expect(400)
    await adminSession.patch(`/api/tickets/${ticketMongoId}/assign`)
      .send({ agentId: agent._id.toString() })
      .expect(200)

    const agentQueue = await agentSession.get('/api/tickets').expect(200)
    assert.equal(agentQueue.body.data.tickets[0].ticketId, ticketId)

    await agentSession.patch(`/api/tickets/${ticketId}/status`)
      .send({ status: 'In Progress' })
      .expect(200)
    await agentSession.post(`/api/tickets/${ticketId}/comments`)
      .send({ message: 'Investigating the access permissions.' })
      .expect(201)
    await agentSession.patch(`/api/tickets/${ticketId}/status`)
      .send({ status: 'Resolved' })
      .expect(200)

    const comments = await requesterSession.get(`/api/tickets/${ticketId}/comments`).expect(200)
    const activity = await requesterSession.get(`/api/tickets/${ticketId}/activity`).expect(200)
    const resolvedTicket = await requesterSession.get(`/api/tickets/${ticketId}`).expect(200)
    assert.equal(comments.body.data.comments.length, 1)
    assert.ok(activity.body.data.activity.some((entry) => entry.action === 'status_changed'))
    assert.equal(resolvedTicket.body.data.ticket.status, 'Resolved')
    assert.equal(resolvedTicket.body.data.ticket.assignedTo.name, agent.name)
  })

  it('enforces role boundaries and protects the final active administrator', async () => {
    await agentSession.patch(`/api/tickets/${ticketId}/assign`)
      .send({ agentId: requester._id.toString() })
      .expect(403)
    await agentSession.post('/api/tickets').send({
      title: 'Agent created ticket',
      description: 'Support agents do not create requester tickets.',
      category: 'Other',
    }).expect(403)
    await requesterSession.patch(`/api/tickets/${ticketId}/status`)
      .send({ status: 'Resolved' })
      .expect(403)
    await requesterSession.get('/api/users').expect(403)
    await adminSession.patch(`/api/users/${admin._id}/role`).send({ role: 'user' }).expect(400)
    await adminSession.patch(`/api/users/${admin._id}/active`).send({ isActive: false }).expect(400)

    const analytics = await adminSession.get('/api/dashboard/analytics').expect(200)
    assert.equal(analytics.body.data.totalTickets, 1)
    const stats = await agentSession.get('/api/dashboard/stats').expect(200)
    assert.equal(stats.body.data.assignedToMe, 1)
  })

  it('prevents uppercase ObjectIds from bypassing administrator self-protection', async () => {
    const roleAdmin = await User.create({
      _id: new mongoose.Types.ObjectId('aaaaaaaaaaaaaaaaaaaaaaaa'),
      name: 'Role Guard Admin',
      email: 'role-guard@resolve.test',
      password: 'secure-password-5',
      role: 'admin',
    })
    const activeAdmin = await User.create({
      _id: new mongoose.Types.ObjectId('bbbbbbbbbbbbbbbbbbbbbbbb'),
      name: 'Active Guard Admin',
      email: 'active-guard@resolve.test',
      password: 'secure-password-6',
      role: 'admin',
    })
    const roleSession = request.agent(app)
    const activeSession = request.agent(app)
    await Promise.all([
      roleSession.post('/api/auth/login').send({ email: roleAdmin.email, password: 'secure-password-5' }).expect(200),
      activeSession.post('/api/auth/login').send({ email: activeAdmin.email, password: 'secure-password-6' }).expect(200),
    ])

    await roleSession.patch(`/api/users/${roleAdmin._id.toString().toUpperCase()}/role`)
      .send({ role: 'user' })
      .expect(400)
    await activeSession.patch(`/api/users/${activeAdmin._id.toString().toUpperCase()}/active`)
      .send({ isActive: false })
      .expect(400)
  })
})
