import mongoose from 'mongoose'

export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || uri === 'your_mongodb_connection_string') {
    throw new Error('MONGO_URI is not configured. Set it in server/.env before starting the API.')
  }
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    })
  } catch (error) {
    const errorName = /^[A-Za-z][A-Za-z0-9]*Error$/.test(error?.name) ? error.name : 'MongoDBError'
    throw new Error(`MongoDB connection failed (${errorName}). Check the Atlas URI, database user, and IP access list. Connection details are redacted.`)
  }
  return mongoose.connection
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}
