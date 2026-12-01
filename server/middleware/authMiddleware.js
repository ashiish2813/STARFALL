const jwt = require('jsonwebtoken');
const { db } = require('../database/db');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'starfall-local-dev-secret-change-in-production';
}

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Please sign in to perform this action.',
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = db
      .prepare(
        'SELECT id, username, display_name, email, avatar_color, bio, created_at FROM users WHERE id = ?'
      )
      .get(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Session is no longer valid. Please sign in again.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Your session has expired or is invalid. Please sign in again.',
    });
  }
}

function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = db
      .prepare(
        'SELECT id, username, display_name, email, avatar_color, bio, created_at FROM users WHERE id = ?'
      )
      .get(decoded.id);
    req.user = user || null;
  } catch {
    req.user = null;
  }

  next();
}

module.exports = {
  getJwtSecret,
  requireAuth,
  optionalAuth,
};
