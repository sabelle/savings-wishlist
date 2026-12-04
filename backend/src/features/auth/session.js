const { createHash } = require('node:crypto');
const pool = require('../../db/client');

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function readSessionHash(req) {
  const match = req.headers.cookie?.match(/(?:^|;\s*)savings_session=([a-f0-9]{64})(?=;|$)/);
  return match ? hashToken(match[1]) : null;
}

async function findSessionUser(req) {
  const tokenHash = readSessionHash(req);
  if (!tokenHash) return null;

  const { rows: [user] } = await pool.query(`
    SELECT users.id, users.email
    FROM auth_sessions
    JOIN users ON users.id = auth_sessions.user_id
    WHERE token_hash = $1 AND expires_at > CURRENT_TIMESTAMP
  `, [tokenHash]);
  return user ?? null;
}

// Express middleware for routes that need a signed-in user. Sets req.user.
async function requireUser(req, res, next) {
  const user = await findSessionUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }
  req.user = user;
  next();
}

module.exports = { hashToken, readSessionHash, findSessionUser, requireUser };
