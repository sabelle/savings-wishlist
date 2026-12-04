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
