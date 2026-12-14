import { assertRequiredEnv } from '../config/env.js'
import { connectDB, disconnectDB } from '../config/db.js'
import User from '../models/User.js'

async function createInitialAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12 || Buffer.byteLength(ADMIN_PASSWORD, 'utf8') > 72) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD of 12 to 72 bytes in server/.env before running this script.')
  }

  assertRequiredEnv()
  await connectDB()
  if (await User.exists({ role: 'admin' })) {
    throw new Error('An administrator already exists. Use the admin account-management API to grant additional roles.')
  }
  const admin = await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL.toLowerCase(),
    password: ADMIN_PASSWORD,
    role: 'admin',
  })
  console.info(`Initial administrator created for ${admin.email}.`)
}

try {
  await createInitialAdmin()
} catch (error) {
  console.error(`Initial administrator creation failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await disconnectDB()
}
