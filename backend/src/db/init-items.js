const { readFile } = require('node:fs/promises');
const path = require('node:path');
const pool = require('./client');

async function initItems() {
  try {
    const sql = await Promise.all(
      ['items.sql', 'categories.sql'].map((file) => readFile(path.join(__dirname, file), 'utf8')),
    );
    await pool.query(sql.join('\n'));
    console.log('Items and categories are ready.');
  } finally {
    await pool.end();
  }
}

initItems().catch((error) => {
  console.error('Could not initialize items table:', error.message);
  process.exitCode = 1;
});
