import { assertRequiredEnv } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import app from './app.js'

const port = Number(process.env.PORT) || 5000

try {
  assertRequiredEnv()
  await connectDB()
  const server = app.listen(port, () => {
    console.info(`ResolveDesk API listening on port ${port}.`)
  })

  async function shutdown(signal) {
    console.info(`${signal} received. Closing HTTP server and MongoDB connection.`)
    server.close(async (error) => {
      if (error) {
        console.error('HTTP server shutdown failed.', error)
        process.exitCode = 1
      }
      try {
        await disconnectDB()
      } catch (disconnectError) {
        console.error('MongoDB disconnect failed.', disconnectError)
        process.exitCode = 1
      }
    })
  }

  process.once('SIGINT', () => shutdown('SIGINT'))
  process.once('SIGTERM', () => shutdown('SIGTERM'))
} catch (error) {
  console.error(`ResolveDesk API could not start: ${error.message}`)
  process.exitCode = 1
}
