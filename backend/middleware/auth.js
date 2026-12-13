const authService = require('../services/authService');
const { UnauthorizedError } = require('../errors');

// Runs BEFORE protected routes. Lets the request through only with a valid token.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';        // e.g. "Bearer eyJhbGci..."
  const [scheme, token] = header.split(' ');             // → ["Bearer", "eyJhbGci..."]

  if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();

  req.user = authService.verify(token);   // throws 401 if fake or expired
  next();                                 // ✅ let the request continue to the route
}

module.exports = requireAuth;