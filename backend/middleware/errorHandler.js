const { AppError } = require('../errors');

// Express recognises an error handler because it has FOUR inputs (err first)
function errorHandler(err, req, res, next) {
  // 1. The request body wasn't valid JSON (e.g. a missing quote)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body is not valid JSON' } });
  }

  // 2. One of OUR errors → use its status, message and details
  if (err instanceof AppError) {
    const body = { message: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.status).json({ error: body });
  }

  // 3. Anything else is an unexpected bug → log it, reply with a generic message
  console.error(err);
  res.status(500).json({ error: { message: 'Something went wrong' } });
}

module.exports = errorHandler;