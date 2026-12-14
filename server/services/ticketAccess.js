import mongoose from 'mongoose'
import Ticket from '../models/Ticket.js'
import AppError from '../utils/AppError.js'

export async function findTicketByIdentifier(identifier) {
  const ticket = mongoose.isValidObjectId(identifier)
    ? await Ticket.findById(identifier)
    : await Ticket.findOne({ ticketId: identifier })
  if (!ticket) throw new AppError('Ticket not found.', 404)
  return ticket
}

export async function requireTicketAccess(identifier, user) {
  const ticket = await findTicketByIdentifier(identifier)
  const isOwner = ticket.createdBy.toString() === user._id.toString()
  const isAssignedAgent = ticket.assignedTo?.toString() === user._id.toString()
  if (user.role !== 'admin' && !isOwner && !isAssignedAgent) {
    throw new AppError('Ticket not found.', 404)
  }
  return ticket
}
