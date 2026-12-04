const express = require('express');
const pool = require('../../db/client');
const { requireUser } = require('../auth/session');

const router = express.Router();

const categories = ['clothes', 'tech', 'home', 'other'];
const waitOptions = [3, 7, 14, 30];

const itemColumns = `
  id, name, price_cents AS "priceCents", link, image_url AS "imageUrl", category, rank, status,
  created_at AS "createdAt", wait_started_at AS "waitStartedAt", wait_until AS "waitUntil",
  decided_at AS "decidedAt", decided_price_cents AS "decidedPriceCents"
`;

function readOptionalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) && url.href.length <= 2000 ? url.href : undefined;
  } catch {
    return undefined;
  }
}

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && !req.is('application/json')) {
    return res.status(415).json({ error: 'Send the request as JSON.' });
  }
  next();
});

router.use(express.json({ limit: '8kb' }));
router.use(requireUser);

// All of the signed-in user's items. Totals are derived from these on the client.
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT ${itemColumns} FROM items WHERE user_id = $1 ORDER BY rank, id`,
    [req.user.id],
  );
  res.json({ items: rows });
});

// Minimal "add item" so the decision flow can be used. Full add/edit/delete lives in the wishlist feature.
router.post('/', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const priceCents = req.body?.priceCents;
  const category = categories.includes(req.body?.category) ? req.body.category : 'other';
  const link = readOptionalUrl(req.body?.link);
  const imageUrl = readOptionalUrl(req.body?.imageUrl);

  if (!name || name.length > 200) {
    return res.status(400).json({ error: 'Give the item a name (up to 200 characters).' });
  }
  if (!Number.isInteger(priceCents) || priceCents < 0 || priceCents > 100_000_000) {
    return res.status(400).json({ error: 'Enter a price of $0 or more.' });
  }
  if (link === undefined || imageUrl === undefined) {
    return res.status(400).json({ error: 'Links must start with http:// or https://.' });
  }

  const { rows: [item] } = await pool.query(`
    INSERT INTO items (user_id, name, price_cents, category, link, image_url, rank)
    VALUES ($1, $2, $3, $4, $5, $6,
            (SELECT COALESCE(MAX(rank), 0) + 1 FROM items WHERE user_id = $1))
    RETURNING ${itemColumns}
  `, [req.user.id, name, priceCents, category, link, imageUrl]);
  res.status(201).json({ item });
});

// Record a decision: bought it, passed on it, or wait longer.
router.post('/:id/decision', async (req, res) => {
  const { decision, days } = req.body ?? {};
  let sql;
  let params = [req.params.id, req.user.id];

  if (decision === 'purchased' || decision === 'passed') {
    // Snapshot the price at decision time. Only considering items can be decided.
    sql = `
      UPDATE items SET status = $3, decided_at = now(), decided_price_cents = price_cents
      WHERE id = $1 AND user_id = $2 AND status = 'considering'
      RETURNING ${itemColumns}`;
    params.push(decision);
  } else if (decision === 'wait') {
    if (!waitOptions.includes(days)) {
      return res.status(400).json({ error: `Choose a waiting period of ${waitOptions.join(', ')} days.` });
    }
    sql = `
      UPDATE items SET wait_started_at = now(), wait_until = now() + make_interval(days => $3)
      WHERE id = $1 AND user_id = $2 AND status = 'considering'
      RETURNING ${itemColumns}`;
    params.push(days);
  } else {
    return res.status(400).json({ error: 'Choose purchased, passed, or wait.' });
  }

  const { rows: [item] } = await pool.query(sql, params);
  if (!item) {
    return res.status(404).json({ error: 'That item is no longer on your wishlist.' });
  }
  res.json({ item });
});

// Undo a decision: the item goes back to considering with its original rank and waiting period.
router.post('/:id/move-back', async (req, res) => {
  const { rows: [item] } = await pool.query(`
    UPDATE items SET status = 'considering', decided_at = NULL, decided_price_cents = NULL
    WHERE id = $1 AND user_id = $2 AND status <> 'considering'
    RETURNING ${itemColumns}
  `, [req.params.id, req.user.id]);
  if (!item) {
    return res.status(404).json({ error: 'That item has already been moved back.' });
  }
  res.json({ item });
});

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.status === 400 || error.status === 413 || error.status === 415) {
    return res.status(error.status).json({ error: 'Invalid request body.' });
  }
  // Non-numeric :id
  if (error.code === '22P02') {
    return res.status(404).json({ error: 'Item not found.' });
  }

  console.error('Items request failed:', error.message);
  res.status(500).json({ error: 'Your wishlist is unavailable right now. Try again.' });
});

module.exports = router;
