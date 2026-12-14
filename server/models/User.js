import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    maxlength: 72,
    validate: {
      validator: (password) => Buffer.byteLength(password, 'utf8') <= 72,
      message: 'Password must be no more than 72 bytes.',
    },
    select: false,
  },
  role: {
    type: String,
    enum: ['user', 'agent', 'admin'],
    default: 'user',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
    required: true,
  },
}, {
  timestamps: true,
  toJSON: {
    transform(document, result) {
      result.id = result._id.toString()
      delete result._id
      delete result.password
      delete result.__v
      return result
    },
  },
})

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password)
}

const User = mongoose.models.User || mongoose.model('User', userSchema)
export default User
