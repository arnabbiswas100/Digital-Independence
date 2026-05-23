const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const env = require('../config/env');

// ── Helpers ─────────────────────────────────────────────────────────────────
function signAccessToken(userId, username) {
  return jwt.sign({ sub: userId, username }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

function signRefreshToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  // No maxAge / expires → session cookie, cleared when browser closes
};

// ── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const result = await db.query('SELECT id, username, password FROM users WHERE username = $1', [username]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Clean up any old refresh tokens for this user (keep only last 5)
    await db.query(
      `DELETE FROM refresh_tokens WHERE user_id = $1 AND id NOT IN (
         SELECT id FROM refresh_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5
       )`,
      [user.id]
    );

    const accessToken = signAccessToken(user.id, user.username);
    const refreshToken = signRefreshToken(user.id);
    const tokenHash = hashToken(refreshToken);

    // Store hashed refresh token in DB
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, tokenHash, expiresAt]
    );

    // Send refresh token as httpOnly session cookie
    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

    res.json({
      accessToken,
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/refresh
 */
async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ error: 'No refresh token', code: 'NO_REFRESH' });
    }

    // Verify JWT signature + expiry
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    } catch {
      res.clearCookie('refreshToken', REFRESH_COOKIE_OPTIONS);
      return res.status(401).json({ error: 'Invalid or expired refresh token', code: 'NO_REFRESH' });
    }

    // Check token exists in DB (not logged out / revoked)
    const tokenHash = hashToken(token);
    const stored = await db.query(
      'SELECT id FROM refresh_tokens WHERE token_hash = $1 AND user_id = $2 AND expires_at > NOW()',
      [tokenHash, decoded.sub]
    );

    if (stored.rows.length === 0) {
      res.clearCookie('refreshToken', REFRESH_COOKIE_OPTIONS);
      return res.status(401).json({ error: 'Refresh token revoked', code: 'NO_REFRESH' });
    }

    // Get user info
    const userRes = await db.query('SELECT id, username FROM users WHERE id = $1', [decoded.sub]);
    const user = userRes.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'User not found', code: 'NO_REFRESH' });
    }

    // Rotate: delete old refresh token, issue new ones
    await db.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);

    const newAccessToken = signAccessToken(user.id, user.username);
    const newRefreshToken = signRefreshToken(user.id);
    const newTokenHash = hashToken(newRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, newTokenHash, expiresAt]
    );

    res.cookie('refreshToken', newRefreshToken, REFRESH_COOKIE_OPTIONS);
    res.json({
      accessToken: newAccessToken,
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const tokenHash = hashToken(token);
      await db.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
    }
    res.clearCookie('refreshToken', REFRESH_COOKIE_OPTIONS);
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, refresh, logout };
