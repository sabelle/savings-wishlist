const { readFile } = require('node:fs/promises');
const path = require('node:path');
const pool = require('./client');

async function initItems() {
  try {
    const sql = await readFile(path.join(__dirname, 'items.sql'), 'utf8');
    await pool.query(sql);
    console.log('Items table is ready.');
  } finally {
    await pool.end();
  }
}

initItems().catch((error) => {
  console.error('Could not initialize the items table:', error.message);
  process.exitCode = 1;
});
