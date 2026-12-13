const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const { ValidationError, UnauthorizedError } = require('../errors');

const SECRET = process.env.JWT_SECRET || 'dev-only-secret';
const EXPIRES_IN = '8h';   // the key card works for one work shift

// Check username + password; if OK, hand out a token
function login(body) {
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!username || !password) {
    throw new ValidationError({ credentials: 'Username and password are required' });
  }

  const user = userRepository.findByUsername(username);

  // Same message whether the user doesn't exist OR the password is wrong
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    throw new UnauthorizedError('Invalid username or password');
  }

  const token = jwt.sign({ sub: user.id, username: user.username }, SECRET, { expiresIn: EXPIRES_IN });
  return { token, user: { id: user.id, username: user.username } };
}

// Check a token; return what's inside it, or throw 401
function verify(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}

module.exports = { login, verify };