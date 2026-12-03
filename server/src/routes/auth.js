const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('../db');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const requireAuth = require('../middleware/auth');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
  jwt.sign(
    { sub: user.id },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
});

// REGISTER
router.post('/register', asyncHandler(async (req, res) => {
  const body = req.body || {};

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!name) {
    throw new ApiError(400, 'Please enter your name.', 'name');
  }

  if (!EMAIL_RE.test(email)) {
    throw new ApiError(400, 'Please enter a valid email.', 'email');
  }

  if (password.length < 8) {
    throw new ApiError(
      400,
      'Password must be at least 8 characters.',
      'password'
    );
  }

  const hash = await bcrypt.hash(password, 10);

  try {
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email, hash]
    );

    res.status(201).json({
      token: signToken(rows[0]),
      user: publicUser(rows[0]),
    });
  } catch (err) {
    if (err.code === '23505') {
      throw new ApiError(
        409,
        'An account with this email already exists.',
        'email'
      );
    }

    throw err;
  }
}));

// LOGIN
router.post('/login', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();

  const { rows } = await db.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );

  const user = rows[0];

  const ok = user && (
    await bcrypt.compare(
      String(body.password || ''),
      user.password_hash
    )
  );

  if (!ok) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  res.json({
    token: signToken(user),
    user: publicUser(user),
  });
}));

// CURRENT USER
router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    'SELECT id, name, email FROM users WHERE id = $1',
    [req.userId]
  );

  if (!rows[0]) {
    throw new ApiError(401, 'Please log in again.');
  }

  res.json({ user: rows[0] });
}));

module.exports = router;