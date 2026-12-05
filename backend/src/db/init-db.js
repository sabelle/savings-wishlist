const { readFile } = require('node:fs/promises');
const path = require('node:path');
const pool = require('./client');

async function initDatabase() {
  const schemas = await Promise.all(
    ['auth.sql', 'items.sql', 'categories.sql'].map((file) =>
      readFile(path.join(__dirname, file), 'utf8'),
    ),
  );
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    // Serialize initialization if more than one service instance starts at once.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('savings-wishlist:db:init'))");
    for (const sql of schemas) {
      await client.query(sql);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

initDatabase()
  .then(() => console.log('Database is ready.'))
  .catch((error) => {
    console.error('Could not initialize the database:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
