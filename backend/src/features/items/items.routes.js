const express = require('express');
const pool = require('../../db/client');
const { requireAuth } = require('../auth/session');

const router = express.Router();

// The 100,000,000-cent ($1,000,000) price cap, 120-character name and 2048-character URLs match
// frontend/src/features/items/ItemForm.jsx. Keep them in sync.
const MAX_PRICE_CENTS = 100_000_000;
// "Wait longer" choices, in days. Keep in sync with WAIT_OPTIONS in frontend/src/features/items/decisions.js.
const WAIT_OPTIONS = [3, 7, 14, 30];

const ITEM_COLUMNS = `
  id, name, price_cents AS "priceCents", link, image_url AS "imageUrl",
  category, created_at AS "createdAt", position, status,
  wait_started_at AS "waitStartedAt", wait_until AS "waitUntil",
  decided_at AS "decidedAt", decided_price_cents AS "decidedPriceCents"
`;

// Items on the wishlist: not deleted and not yet bought or passed on. Only these are ranked.
const ACTIVE = `deleted_at IS NULL AND status = 'considering'`;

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

  if (body.category != null &&
      (typeof body.category !== 'string' || !body.category || body.category.length > 60 || body.category.includes('\0'))) {
    return { error: 'Choose a category from the list.' };
  }

  return {
    item: { name, priceCents, link: link.url, imageUrl: imageUrl.url, category: body.category ?? 'Uncategorized' },
  };
}

const MAX_ITEM_ID = 2147483647; // Largest Postgres integer.

// The user's active items in rank order. GET / and PUT /order both return this list.
async function listItems(userId) {
  const { rows } = await pool.query(
    `SELECT ${ITEM_COLUMNS} FROM items
     WHERE user_id = $1 AND ${ACTIVE}
     ORDER BY position, id`,
    [userId],
  );
  return rows;
}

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
  res.json({ items: await listItems(req.user.id) });
});

// Bought and passed-on items, newest decision first. Totals are added up from these on the client.
router.get('/decided', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT ${ITEM_COLUMNS} FROM items
     WHERE user_id = $1 AND deleted_at IS NULL AND status <> 'considering'
     ORDER BY decided_at DESC, id DESC`,
    [req.user.id],
  );
  res.json({ items: rows });
});

router.post('/', async (req, res) => {
  const { item, error } = validateItem(req.body);
  if (error) return res.status(400).json({ error });

  const { rows: [created] } = await pool.query(`
    INSERT INTO items (user_id, name, price_cents, link, image_url, category, position)
    VALUES ($1, $2, $3, $4, $5, $6, (
      -- New items go to the bottom of the ranking, so adding never changes the top item.
      SELECT COALESCE(MAX(position), 0) + 1 FROM items WHERE user_id = $1 AND ${ACTIVE}
    ))
    RETURNING ${ITEM_COLUMNS}
  `, [req.user.id, item.name, item.priceCents, item.link, item.imageUrl, item.category]);

  res.status(201).json({ item: created });
});

// Saves a new ranking. The body lists every active item id, top first.
// Must stay above PUT /:id, or "order" would be read as an item id.
router.put('/order', async (req, res) => {
  const { ids } = req.body ?? {};
  const isValidId = (id) => Number.isInteger(id) && id > 0 && id <= MAX_ITEM_ID;
  if (!Array.isArray(ids) || !ids.every(isValidId) || new Set(ids).size !== ids.length) {
    return res.status(400).json({ error: 'Send ids as a list of item ids with no repeats.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Lock the user's active items, so an add or delete can't land in the middle of the save.
    const { rows: current } = await client.query(
      `SELECT id FROM items WHERE user_id = $1 AND ${ACTIVE} FOR UPDATE`,
      [req.user.id],
    );
    const sentIds = new Set(ids);
    if (current.length !== ids.length || !current.every((row) => sentIds.has(row.id))) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Your wishlist changed since you opened this.' });
    }

    // Number the items 1, 2, 3… in the order sent.
    await client.query(`
      UPDATE items SET position = new_order.n
      FROM unnest($2::int[]) WITH ORDINALITY AS new_order(id, n)
      WHERE items.id = new_order.id AND items.user_id = $1
    `, [req.user.id, ids]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  res.json({ items: await listItems(req.user.id) });
});

router.put('/:id', async (req, res) => {
  const { item, error } = validateItem(req.body);
  if (error) return res.status(400).json({ error });

  const { rows: [updated] } = await pool.query(`
    UPDATE items
    SET name = $3, price_cents = $4, link = $5, image_url = $6, category = $7
    WHERE id = $1 AND user_id = $2 AND ${ACTIVE}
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

// Record a decision: bought it, passed on it, or wait longer. Only wishlist items can be decided,
// and they can be decided before the wait is over.
router.post('/:id/decision', async (req, res) => {
  const { decision, days } = req.body ?? {};
  let sql;
  const params = [req.itemId, req.user.id];

  if (decision === 'purchased' || decision === 'passed') {
    // Keep the price at decision time (see decided_price_cents in items.sql).
    sql = `
      UPDATE items SET status = $3, decided_at = CURRENT_TIMESTAMP, decided_price_cents = price_cents
      WHERE id = $1 AND user_id = $2 AND ${ACTIVE}
      RETURNING ${ITEM_COLUMNS}`;
    params.push(decision);
  } else if (decision === 'wait') {
    if (!WAIT_OPTIONS.includes(days)) {
      return res.status(400).json({ error: `Choose a waiting period of ${WAIT_OPTIONS.join(', ')} days.` });
    }
    sql = `
      UPDATE items SET wait_started_at = CURRENT_TIMESTAMP,
                       wait_until = CURRENT_TIMESTAMP + make_interval(days => $3)
      WHERE id = $1 AND user_id = $2 AND ${ACTIVE}
      RETURNING ${ITEM_COLUMNS}`;
    params.push(days);
  } else {
    return res.status(400).json({ error: 'Choose purchased, passed, or wait.' });
  }

  const { rows: [item] } = await pool.query(sql, params);
  if (!item) return res.status(404).json({ error: 'That item is no longer on your wishlist.' });
  res.json({ item });
});

// Undo a decision: the item goes back on the wishlist. It returns to its old place in the
// ranking if that place is still free, otherwise to the bottom, so two items never share a rank.
router.post('/:id/move-back', async (req, res) => {
  const { rows: [item] } = await pool.query(`
    UPDATE items SET status = 'considering', decided_at = NULL, decided_price_cents = NULL,
      position = CASE
        WHEN EXISTS (
          SELECT 1 FROM items AS other
          WHERE other.user_id = $2 AND other.deleted_at IS NULL AND other.status = 'considering' AND other.position = items.position
        )
        THEN (SELECT COALESCE(MAX(position), 0) + 1 FROM items AS other WHERE other.user_id = $2 AND other.deleted_at IS NULL AND other.status = 'considering')
        ELSE position
      END
    WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL AND status <> 'considering'
    RETURNING ${ITEM_COLUMNS}
  `, [req.itemId, req.user.id]);

  if (!item) return res.status(404).json({ error: 'That item is already on your wishlist.' });
  res.json({ item });
});

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.code === '23503' && error.constraint === 'items_wishlist_category_fk') {
    return res.status(409).json({ error: 'That category is no longer available. Choose a different one.' });
  }

  if (error.status === 400 || error.status === 413 || error.status === 415) {
    return res.status(error.status).json({ error: 'Invalid request body.' });
  }

  console.error('Items request failed:', error.message);
  res.status(500).json({ error: 'Something went wrong. Try again.' });
});

module.exports = router;
