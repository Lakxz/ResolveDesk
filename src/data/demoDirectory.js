import { agents, users } from './sampleData'

const directory = {
  agents: agents.map((person) => ({ ...person })),
  users: users.map((person) => ({ ...person })),
}

export function getDirectoryPeople(type) {
  return directory[type].map((person) => ({ ...person }))
}

export function getActiveAgents() {
  return directory.agents.filter((agent) => agent.active).map((agent) => ({ ...agent }))
}

export function updateDirectoryPerson(type, email, updates) {
  const person = directory[type].find((item) => item.email === email)
  if (!person) throw new Error(`Account ${email} was not found.`)
  Object.assign(person, updates)
  return { ...person }
}
