import mongoose from 'mongoose'
import { assertRequiredEnv } from '../config/env.js'

function safeLabel(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_.-]{1,64}$/.test(value)
    ? value
    : undefined
}

function summarizeError(error) {
  const queue = [error]
  const visited = new Set()
  const chain = []

  while (queue.length && chain.length < 12) {
    const current = queue.shift()
    if (!current || typeof current !== 'object' || visited.has(current)) continue
    visited.add(current)

    const entry = {
      name: safeLabel(current.name),
      code: typeof current.code === 'number' ? current.code : safeLabel(current.code),
      codeName: safeLabel(current.codeName),
    }
    if (entry.name || entry.code !== undefined || entry.codeName) chain.push(entry)

    for (const key of ['cause', 'reason', 'error', 'originalError']) {
      if (current[key] && typeof current[key] === 'object') queue.push(current[key])
    }
    if (current.servers instanceof Map) {
      for (const server of current.servers.values()) {
        if (server?.error) queue.push(server.error)
      }
    }
  }

  const codes = chain.map((entry) => entry.codeName || entry.code || entry.name)
  let interpretation = 'Inspect the listed error names/codes; no credentials or raw messages were emitted.'
  if (codes.some((code) => code === 18 || code === 'AuthenticationFailed')) {
    interpretation = 'Authentication was rejected. Verify the Atlas database username/password and URL-encode reserved password characters.'
  } else if (codes.some((code) => ['ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ECONNREFUSED'].includes(code))) {
    interpretation = 'The host could not be reached or resolved. Check the URI hostname, DNS, and network path.'
  } else if (chain.some((entry) => entry.name === 'MongoParseError')) {
    interpretation = 'The MongoDB driver rejected the URI syntax or its encoded credentials.'
  }

  return { chain, interpretation }
}

function classifyServerResponse(error) {
  const message = String(error?.message || error?.errmsg || '').toLowerCase()
  if (/ip address|access list|not whitelisted|not allowed to access|network access/.test(message)) {
    return 'network_access_rejected'
  }
  if (/authentication failed|bad auth|unable to authenticate|sasl.*failed/.test(message)) {
    return 'authentication_rejected'
  }
  if (/not authorized|unauthorized|insufficient privilege|not permitted/.test(message)) {
    return 'authorization_rejected'
  }
  return 'unclassified_server_error'
}

function inspectUri(uri) {
  const schemeMatch = uri.match(/^(mongodb(?:\+srv)?:\/\/)/i)
  if (!schemeMatch) {
    return {
      supportedScheme: false,
      hostnamePresent: false,
      credentialStructureUnambiguous: false,
      percentEscapesWellFormed: false,
      passwordHasUnescapedReservedCharacters: false,
    }
  }

  const authority = uri.slice(schemeMatch[0].length).split(/[/?#]/, 1)[0]
  const atPositions = [...authority.matchAll(/@/g)].map((match) => match.index)
  const hasOneCredentialSeparator = atPositions.length === 1
  const credentialText = hasOneCredentialSeparator ? authority.slice(0, atPositions[0]) : ''
  const hostText = hasOneCredentialSeparator ? authority.slice(atPositions[0] + 1) : authority
  const credentialColon = credentialText.indexOf(':')
  const username = credentialColon > 0 ? credentialText.slice(0, credentialColon) : ''
  const password = credentialColon > 0 ? credentialText.slice(credentialColon + 1) : ''
  let percentEscapesWellFormed = true

  try {
    if (username) decodeURIComponent(username)
    if (password) decodeURIComponent(password)
  } catch {
    percentEscapesWellFormed = false
  }

  return {
    supportedScheme: true,
    scheme: schemeMatch[0].slice(0, -3).toLowerCase(),
    hostnamePresent: Boolean(hostText),
    usernamePresent: Boolean(username),
    passwordPresent: Boolean(password),
    credentialsPresent: Boolean(username && password),
    credentialStructureUnambiguous: hasOneCredentialSeparator && credentialColon > 0,
    percentEscapesWellFormed,
    usernameHasUnescapedReservedCharacters: /[$:/?#[\]@]/.test(username),
    passwordHasUnescapedReservedCharacters: /[$:/?#[\]@]/.test(password),
  }
}

try {
  assertRequiredEnv()
} catch {
  console.error('Backend environment validation failed. Check required settings in server/.env; values were not printed.')
  process.exitCode = 1
}

if (process.exitCode !== 1) {
  const uriInspection = inspectUri(process.env.MONGO_URI)
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    console.info(JSON.stringify({
      success: true,
      uriInspection,
      connectionDetailsPrinted: false,
    }, null, 2))
  } catch (error) {
    console.error(JSON.stringify({
      success: false,
      uriInspection,
      serverResponseCategory: classifyServerResponse(error),
      ...summarizeError(error),
      connectionDetailsPrinted: false,
    }, null, 2))
    process.exitCode = 1
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
  }
}
