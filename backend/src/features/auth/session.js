const { createHash } = require('node:crypto');
const pool = require('../../db/client');

const cookieName = 'savings_session';
const sessionCookiePattern = new RegExp(`(?:^|;\\s*)${cookieName}=([a-f0-9]{64})(?=;|$)`);

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function readSessionHash(req) {
  const match = req.headers.cookie?.match(sessionCookiePattern);
  return match ? hashToken(match[1]) : null;
}

async function findSessionUser(tokenHash) {
  const { rows: [user] } = await pool.query(`
    SELECT users.id, users.email
    FROM auth_sessions
    JOIN users ON users.id = auth_sessions.user_id
    WHERE token_hash = $1 AND expires_at > CURRENT_TIMESTAMP
  `, [tokenHash]);
  return user;
}

async function requireAuth(req, res, next) {
  const tokenHash = readSessionHash(req);
  const user = tokenHash && await findSessionUser(tokenHash);
  if (!user) {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }

  req.user = user;
  next();
}

module.exports = { cookieName, hashToken, readSessionHash, findSessionUser, requireAuth };
