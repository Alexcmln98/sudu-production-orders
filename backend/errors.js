// The base type: every app error has a message, an HTTP status, and optional details
class AppError extends Error {
  constructor(message, status, details) {
    super(message);          // let the normal Error store the message
    this.status = status;    // which HTTP code to reply with
    this.details = details;  // extra info, e.g. one message per field
  }
}

// Specific kinds, each with its status code built in
class ValidationError extends AppError {
  constructor(details) { super('Validation failed', 400, details); }
}
class NotFoundError extends AppError {
  constructor(message) { super(message, 404); }
}
class ConflictError extends AppError {
  constructor(message) { super(message, 409); }
}
class UnauthorizedError extends AppError {
  constructor(message = 'Login required') { super(message, 401); }
}

module.exports = { AppError, ValidationError, NotFoundError, ConflictError, UnauthorizedError };