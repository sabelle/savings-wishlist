const express = require('express');
const pool = require('../../db/client');
const { requireAuth } = require('../auth/session');

const router = express.Router();

router.use(requireAuth);
router.use(express.json({ limit: '4kb' }));
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name FROM wishlist_categories WHERE user_id = $1 ORDER BY lower(name)',
    [req.user.id],
  );
  res.json({ categories: rows });
});

router.post('/', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 60 || name.includes('\0')) {
    return res.status(400).json({ error: 'Enter a category name of 1 to 60 characters.' });
  }

  const { rows: [category] } = await pool.query(
    `INSERT INTO wishlist_categories (user_id, name) VALUES ($1, $2)
     ON CONFLICT DO NOTHING RETURNING id, name`,
    [req.user.id, name],
  );
  if (!category) return res.status(409).json({ error: 'You already have a category with that name.' });
  res.status(201).json({ category });
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: 'That category was not found.' });
  }

  const { rowCount } = await pool.query(
    'DELETE FROM wishlist_categories WHERE id = $1 AND user_id = $2',
    [id, req.user.id],
  );
  if (!rowCount) return res.status(404).json({ error: 'That category was not found.' });
  res.sendStatus(204);
});

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.constraint === 'wishlist_default_category_protected') {
    return res.status(409).json({ error: error.message });
  }
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ error: 'Invalid request body.' });
  }
  console.error('Categories request failed:', error.message);
  res.status(500).json({ error: 'Something went wrong. Try again.' });
});

module.exports = router;
