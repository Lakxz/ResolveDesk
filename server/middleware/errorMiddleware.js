export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} was not found.`,
  })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  let statusCode = error.statusCode || error.status || 500
  let message = error.isOperational ? error.message : 'Internal server error.'
  let errors = error.errors || []

  if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation failed.'
    errors = Object.values(error.errors).map((item) => ({ field: item.path, message: item.message }))
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = 'The supplied identifier or value is invalid.'
  } else if (error.code === 11000) {
    statusCode = 409
    const field = Object.keys(error.keyPattern || {})[0]
    message = field === 'email' ? 'An account with this email already exists.' : 'A record with this value already exists.'
  } else if (error.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request payload is too large.'
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body contains invalid JSON.'
  } else if (!error.isOperational) {
    console.error(error)
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors.length ? { errors } : {}),
  })
}
