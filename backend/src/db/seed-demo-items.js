// Dev helper: fills an existing account with sample items in different waiting/decision states,
// so the decision flow can be tried without waiting 14 real days.
// Usage: npm run db:seed:demo -- you@example.com
const pool = require('./client');

// [name, price in dollars, category, rank, days since added, status, days since decided]
const sampleItems = [
  ['Noise-cancelling headphones', 349, 'tech', 1, 8, 'considering'],
  ['Platform sneakers', 120, 'clothes', 2, 3, 'considering'],
  ['Oversized denim jacket', 89, 'clothes', 3, 14, 'considering'],
  ['Desk lamp with phone charger', 45, 'home', 4, 11, 'considering'],
  ['Mini waffle maker', 35, 'home', 5, 16, 'considering'],
  ['Insulated water bottle', 38, 'home', 6, 30, 'purchased', 16],
  ['Vintage graphic tee', 28, 'clothes', 7, 25, 'passed', 11],
  ['Matcha whisk set', 32, 'home', 8, 22, 'passed', 8],
  ['Phone grip', 15, 'tech', 9, 19, 'passed', 5],
];

async function seed(email) {
  const { rows: [user] } = await pool.query('SELECT id FROM users WHERE email = $1', [email.trim().toLowerCase()]);
  if (!user) throw new Error(`No account found for ${email}. Sign up in the app first.`);

  // Rank sample items after anything already on the list.
  const { rows: [{ maxRank }] } = await pool.query(
    'SELECT COALESCE(MAX(rank), 0) AS "maxRank" FROM items WHERE user_id = $1',
    [user.id],
  );

  for (const [name, price, category, rank, addedDaysAgo, status, decidedDaysAgo] of sampleItems) {
    await pool.query(`
      INSERT INTO items (user_id, name, price_cents, category, rank, status,
                         created_at, wait_started_at, wait_until, decided_at, decided_price_cents)
      VALUES ($1, $2, $3::integer, $4, $5, $6::text,
              now() - make_interval(days => $7::integer),
              now() - make_interval(days => $7::integer),
              now() - make_interval(days => $7::integer) + interval '14 days',
              CASE WHEN $6::text = 'considering' THEN NULL ELSE now() - make_interval(days => $8::integer) END,
              CASE WHEN $6::text = 'considering' THEN NULL ELSE $3::integer END)
    `, [user.id, name, price * 100, category, maxRank + rank, status, addedDaysAgo, decidedDaysAgo ?? 0]);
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
