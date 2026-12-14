import { it } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'

it('redacts connection strings from MongoDB connection errors', async () => {
  const originalConnect = mongoose.connect
  const privateUri = 'mongodb+srv://sample-user:sample-password@sample.invalid/test'
  mongoose.connect = async () => {
    throw new Error(`Connection failed for ${privateUri}`)
  }

  try {
    await assert.rejects(connectDB(privateUri), (error) => {
      assert.match(error.message, /Connection details are redacted/)
      assert.doesNotMatch(error.message, /sample-user|sample-password|sample\.invalid/)
      return true
    })
  } finally {
    mongoose.connect = originalConnect
  }
})
