import mongoose from 'mongoose'

const activityLogSchema = new mongoose.Schema({
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true,
    index: true,
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['created', 'updated', 'assigned', 'status_changed', 'commented', 'deleted'],
  },
  oldValue: {
    type: String,
    maxlength: 500,
    default: '',
  },
  newValue: {
    type: String,
    maxlength: 500,
    default: '',
  },
}, { timestamps: true })

activityLogSchema.index({ ticket: 1, createdAt: -1 })

const ActivityLog = mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema)
export default ActivityLog
