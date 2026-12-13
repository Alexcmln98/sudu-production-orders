const db = require('../db');

function findByUsername(username) {
  return db
    .prepare('SELECT id, username, password_hash AS passwordHash FROM users WHERE username = ?')
    .get(username);
}

module.exports = { findByUsername };