const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../database/db');
const { getJwtSecret } = require('../middleware/authMiddleware');

const AVATAR_COLORS = [
  '#38bdf8',
  '#8b5cf6',
  '#f472b6',
  '#fbbf24',
  '#60a5fa',
  '#a78bfa',
  '#34d399',
];

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

exports.register = async (req, res, next) => {
  try {
    const rawUsername = String(req.body.username || '').trim().toLowerCase();
    const rawDisplayName = String(req.body.display_name || req.body.displayName || '').trim();
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!rawUsername || !/^[a-z0-9_]{3,24}$/.test(rawUsername)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3–24 characters using letters, numbers, or underscores.',
      });
    }

    const displayName = rawDisplayName || rawUsername;
    if (displayName.length < 2 || displayName.length > 40) {
      return res.status(400).json({
        success: false,
        message: 'Display name must be between 2 and 40 characters.',
      });
    }

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existing = db
      .prepare('SELECT id, username, email FROM users WHERE username = ? OR email = ?')
      .get(rawUsername, rawEmail);

    if (existing) {
      const conflictField = existing.email === rawEmail ? 'email' : 'username';
      return res.status(409).json({
        success: false,
        message: `An account with this ${conflictField} already exists.`,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const result = db
      .prepare(
        `INSERT INTO users (username, display_name, email, password, avatar_color, bio)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(rawUsername, displayName, rawEmail, hashedPassword, avatarColor, '');

    const createdUser = db
      .prepare(
        'SELECT id, username, display_name, email, avatar_color, bio, created_at FROM users WHERE id = ?'
      )
      .get(result.lastInsertRowid);

    const token = signToken(createdUser);

    return res.status(201).json({
      success: true,
      message: 'Welcome to STARFALL! Your constellation begins now.',
      token,
      user: createdUser,
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || req.body.email || req.body.username || '')
      .trim()
      .toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email/username and password.',
      });
    }

    const user = db
      .prepare('SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?')
      .get(identifier, identifier);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email/username and password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email/username and password.',
      });
    }

    const token = signToken(user);

    return res.json({
      success: true,
      message: 'Welcome back under the stars!',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = (_req, res) => {
  return res.json({
    success: true,
    message: 'Signed out cleanly.',
  });
};

exports.getMe = (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
};

exports.updateProfile = (req, res, next) => {
  try {
    const displayName = String(req.body.display_name || req.user.display_name).trim();
    const bio = String(req.body.bio ?? req.user.bio ?? '').trim().slice(0, 160);
    const avatarColor = String(req.body.avatar_color || req.user.avatar_color).trim();

    if (displayName.length < 2 || displayName.length > 40) {
      return res.status(400).json({
        success: false,
        message: 'Display name must be between 2 and 40 characters.',
      });
    }

    const safeColor = /^#[0-9a-fA-F]{6}$/.test(avatarColor)
      ? avatarColor
      : req.user.avatar_color;

    db.prepare(
      'UPDATE users SET display_name = ?, bio = ?, avatar_color = ? WHERE id = ?'
    ).run(displayName, bio, safeColor, req.user.id);

    const updatedUser = db
      .prepare(
        'SELECT id, username, display_name, email, avatar_color, bio, created_at FROM users WHERE id = ?'
      )
      .get(req.user.id);

    return res.json({
      success: true,
      message: 'Profile updated.',
      user: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};
