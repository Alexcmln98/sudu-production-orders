const express = require('express');
const authService = require('../services/authService');

const router = express.Router();

// POST /api/auth/login  { username, password }  →  { token, user }
router.post('/login', (req, res) => {
  res.json(authService.login(req.body));
});

module.exports = router;