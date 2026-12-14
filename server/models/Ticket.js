import mongoose from 'mongoose'

export const TICKET_CATEGORIES = ['Hardware', 'Software', 'Network', 'Account Access', 'Other']
export const TICKET_PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']

const ticketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true,
    immutable: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 160,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 15,
    maxlength: 5000,
  },
  category: {
    type: String,
    enum: TICKET_CATEGORIES,
    required: true,
  },
  priority: {
    type: String,
    enum: TICKET_PRIORITIES,
    required: true,
    default: 'Medium',
  },
  status: {
    type: String,
    enum: TICKET_STATUSES,
    required: true,
    default: 'Open',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    immutable: true,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
})

ticketSchema.index({ createdBy: 1, createdAt: -1 })
ticketSchema.index({ assignedTo: 1, status: 1, createdAt: -1 })
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 })

const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema)
export default Ticket
