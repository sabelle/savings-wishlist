CREATE TABLE IF NOT EXISTS items (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  link text,
  image_url text,
  category text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- Set when the user deletes the item. Undo clears it, so the item keeps its id and date added.
  deleted_at timestamptz
);

-- Adds the column to tables created before it existed.
ALTER TABLE items ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE INDEX IF NOT EXISTS items_user_id_idx ON items (user_id);

-- "Shoes & bags" was split into "Shoes" and "Bags". Old items move to "Shoes".
UPDATE items SET category = 'Shoes' WHERE category = 'Shoes & bags';

-- Ranking: 1 is the top. Gaps are fine; only the order matters.
ALTER TABLE items ADD COLUMN IF NOT EXISTS position integer;

-- Existing items get positions in their current order (newest first), so nothing jumps.
UPDATE items SET position = ranked.n
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
  FROM items
) AS ranked
WHERE items.id = ranked.id AND items.position IS NULL;

ALTER TABLE items ALTER COLUMN position SET NOT NULL;
CREATE INDEX IF NOT EXISTS items_user_position_idx ON items (user_id, position);

-- Purchase decisions. Only 'considering' items are on the wishlist and in the ranking.
-- Bought and passed items leave the ranking but keep their old position, so Undo can put them back.
ALTER TABLE items ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'considering'
  CHECK (status IN ('considering', 'purchased', 'passed'));

-- Waiting period: 14 days from when the item was added. Waiting longer restarts it.
-- Existing items start their wait from the date they were added.
ALTER TABLE items ADD COLUMN IF NOT EXISTS wait_started_at timestamptz;
ALTER TABLE items ADD COLUMN IF NOT EXISTS wait_until timestamptz;
UPDATE items SET wait_started_at = created_at, wait_until = created_at + interval '14 days'
WHERE wait_started_at IS NULL OR wait_until IS NULL;
ALTER TABLE items
  ALTER COLUMN wait_started_at SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN wait_started_at SET NOT NULL,
  ALTER COLUMN wait_until SET DEFAULT CURRENT_TIMESTAMP + interval '14 days',
  ALTER COLUMN wait_until SET NOT NULL;

-- Set when the user buys or passes. decided_price_cents keeps the price at that moment,
-- so totals don't change if the item is edited later.
ALTER TABLE items ADD COLUMN IF NOT EXISTS decided_at timestamptz;
ALTER TABLE items ADD COLUMN IF NOT EXISTS decided_price_cents integer;
