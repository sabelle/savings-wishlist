// Dev helper: fills an existing account with sample items in different waiting and decision
// states, so the decision flow can be tried without waiting 14 real days.
// Usage: npm run db:seed:demo -- you@example.com
const pool = require('./client');

// [name, price in dollars, category, days since added, status, days since decided]
const sampleItems = [
  ['Noise-cancelling headphones', 249, 'Tech', 8, 'considering'],
  ['Platform sneakers', 120, 'Shoes', 3, 'considering'],
  ['Oversized denim jacket', 89, 'Clothes', 14, 'considering'],
  ['Desk lamp with phone charger', 45, 'Home', 11, 'considering'],
  ['Mini waffle maker', 35, 'Home', 16, 'considering'],
  ['Insulated water bottle', 38, 'Sports & outdoors', 30, 'purchased', 16],
  ['Vintage graphic tee', 28, 'Clothes', 25, 'passed', 11],
  ['Matcha whisk set', 32, 'Home', 22, 'passed', 8],
  ['Phone grip', 15, 'Tech', 19, 'passed', 5],
];

async function seed(email) {
  const { rows: [user] } = await pool.query('SELECT id FROM users WHERE email = $1', [email.trim().toLowerCase()]);
  if (!user) throw new Error(`No account found for ${email}. Sign up in the app first.`);

  // Sample items go below anything already on the list.
  const { rows: [{ maxPosition }] } = await pool.query(
    'SELECT COALESCE(MAX(position), 0) AS "maxPosition" FROM items WHERE user_id = $1',
    [user.id],
  );

  let position = maxPosition;
  for (const [name, price, category, addedDaysAgo, status, decidedDaysAgo] of sampleItems) {
    position += 1;
    await pool.query(`
      INSERT INTO items (user_id, name, price_cents, category, position, status,
                         created_at, wait_started_at, wait_until, decided_at, decided_price_cents)
      VALUES ($1, $2, $3::integer,
              COALESCE((SELECT name FROM wishlist_categories WHERE user_id = $1 AND lower(name) = lower($4)), 'Uncategorized'),
              $5, $6::text,
              now() - make_interval(days => $7::integer),
              now() - make_interval(days => $7::integer),
              now() - make_interval(days => $7::integer) + interval '14 days',
              CASE WHEN $6::text = 'considering' THEN NULL ELSE now() - make_interval(days => $8::integer) END,
              CASE WHEN $6::text = 'considering' THEN NULL ELSE $3::integer END)
    `, [user.id, name, price * 100, category, position, status, addedDaysAgo, decidedDaysAgo ?? 0]);
  }
  console.log(`Added ${sampleItems.length} sample items for ${email}.`);
}

const email = process.argv[2];
if (!email) {
  console.error('Usage: npm run db:seed:demo -- you@example.com');
  process.exitCode = 1;
} else {
  seed(email)
    .catch((error) => {
      console.error('Could not seed sample items:', error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
