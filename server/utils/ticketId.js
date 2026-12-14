import TicketCounter from '../models/TicketCounter.js'

export async function nextTicketId() {
  const options = { upsert: true, new: true }
  const increment = { $inc: { sequence: 1 } }
  let counter
  try {
    counter = await TicketCounter.findOneAndUpdate({ _id: 'tickets' }, increment, options)
  } catch (error) {
    if (error.code !== 11000) throw error
    counter = await TicketCounter.findOneAndUpdate({ _id: 'tickets' }, increment, { ...options, upsert: false })
  }
  return `TKT-${1000 + counter.sequence}`
}
