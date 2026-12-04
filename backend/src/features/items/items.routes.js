const express = require('express');
const pool = require('../../db/client');
const { requireAuth } = require('../auth/session');

const router = express.Router();

// Keep in sync with CATEGORIES in frontend/src/features/items/categories.js.
const CATEGORIES = ['Clothes', 'Shoes', 'Bags', 'Beauty', 'Tech', 'Home', 'Books & media', 'Sports & outdoors', 'Toys & games', 'Other'];
// The 100,000,000-cent ($1,000,000) price cap, 120-character name and 2048-character URLs match
// frontend/src/features/items/ItemForm.jsx. Keep them in sync.
const MAX_PRICE_CENTS = 100_000_000;

const ITEM_COLUMNS = `
  id, name, price_cents AS "priceCents", link, image_url AS "imageUrl",
  category, created_at AS "createdAt", position
`;

function isWebAddress(text) {
  try {
    const url = new URL(text);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function readOptionalUrl(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) return { url: null };
  if (text.length > 2048 || !isWebAddress(text)) return { error: true };
  return { url: text };
}

// Returns { item } with cleaned values, or { error } with a message for the user.
function validateItem(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 120) {
    return { error: 'Name is required and can be up to 120 characters.' };
  }

  const priceCents = body.priceCents;
  if (!Number.isInteger(priceCents) || priceCents < 0 || priceCents > MAX_PRICE_CENTS) {
    return { error: 'Price is required. Enter a price of $0 or more.' };
  }

  const link = readOptionalUrl(body.link);
  if (link.error) {
    return { error: 'Enter a link that is a web address, like https://shop.com/item.' };
  }

  const imageUrl = readOptionalUrl(body.imageUrl);
  if (imageUrl.error) {
    return { error: 'Enter an image URL that is a web address, like https://shop.com/photo.jpg.' };
  }

  if (!CATEGORIES.includes(body.category)) {
    return { error: 'Choose a category from the list.' };
  }

  return {
    item: { name, priceCents, link: link.url, imageUrl: imageUrl.url, category: body.category },
  };
}

const MAX_ITEM_ID = 2147483647; // Largest Postgres integer.

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if ((req.method === 'POST' || req.method === 'PUT') && !req.is('application/json')) {
    return res.status(415).json({ error: 'Send the request as JSON.' });
  }
  next();
});

router.use(express.json({ limit: '16kb' }));
router.use(requireAuth);

// Every /:id route gets a checked req.itemId. Ids that aren't positive whole numbers
// within the integer column's range are treated as not found.
router.param('id', (req, res, next, value) => {
  const id = /^[1-9]\d{0,9}$/.test(value) ? Number(value) : 0;
  if (!id || id > MAX_ITEM_ID) return res.status(404).json({ error: 'That item was not found.' });
  req.itemId = id;
  next();
});

router.get('/', async (req, res) => {
  const { rows: items } = await pool.query(
    `SELECT ${ITEM_COLUMNS} FROM items
     WHERE user_id = $1 AND deleted_at IS NULL
     ORDER BY position, id`,
    [req.user.id],
  );
  res.json({ items });
});

router.post('/', async (req, res) => {
  const { item, error } = validateItem(req.body);
  if (error) return res.status(400).json({ error });

  const { rows: [created] } = await pool.query(`
    INSERT INTO items (user_id, name, price_cents, link, image_url, category, position)
    VALUES ($1, $2, $3, $4, $5, $6, (
      -- New items go to the bottom of the ranking.
      SELECT COALESCE(MAX(position), 0) + 1 FROM items WHERE user_id = $1 AND deleted_at IS NULL
    ))
    RETURNING ${ITEM_COLUMNS}
  `, [req.user.id, item.name, item.priceCents, item.link, item.imageUrl, item.category]);

  res.status(201).json({ item: created });
});

router.put('/:id', async (req, res) => {
  const { item, error } = validateItem(req.body);
  if (error) return res.status(400).json({ error });

  const { rows: [updated] } = await pool.query(`
    UPDATE items
    SET name = $3, price_cents = $4, link = $5, image_url = $6, category = $7
    WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
    RETURNING ${ITEM_COLUMNS}
  `, [req.itemId, req.user.id, item.name, item.priceCents, item.link, item.imageUrl, item.category]);

  if (!updated) return res.status(404).json({ error: 'That item was not found.' });
  res.json({ item: updated });
});

// Deleting only marks the item, so Undo can bring it back with the same id and date added.
router.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query(
    'UPDATE items SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [req.itemId, req.user.id],
  );

  if (rowCount === 0) return res.status(404).json({ error: 'That item was not found.' });
  res.sendStatus(204);
});

// Undo a delete.
router.post('/:id/restore', async (req, res) => {
  const { rows: [restored] } = await pool.query(`
    UPDATE items SET deleted_at = NULL
    WHERE id = $1 AND user_id = $2 AND deleted_at IS NOT NULL
    RETURNING ${ITEM_COLUMNS}
  `, [req.itemId, req.user.id]);

  if (!restored) return res.status(404).json({ error: 'That item was not found.' });
  res.json({ item: restored });
});

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.status === 400 || error.status === 413 || error.status === 415) {
    return res.status(error.status).json({ error: 'Invalid request body.' });
  }

  console.error('Items request failed:', error.message);
  res.status(500).json({ error: 'Something went wrong. Try again.' });
});

module.exports = router;
