-- Wishlist items. Requires auth.sql (users table) to run first.
CREATE TABLE IF NOT EXISTS items (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  link text,
  image_url text,
  category text NOT NULL DEFAULT 'other',
  -- Lower rank = wanted more. The considering item with the lowest rank is the user's top goal.
  rank integer NOT NULL,
  status text NOT NULL DEFAULT 'considering' CHECK (status IN ('considering', 'purchased', 'passed')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- Waiting period. Starts at 14 days and restarts when the user chooses to wait longer.
  wait_started_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  wait_until timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP + interval '14 days',
  -- Set when the user buys or passes. decided_price_cents snapshots the price so later edits
  -- to the item don't silently change totals spent or earned.
  decided_at timestamptz,
  decided_price_cents integer
);

CREATE INDEX IF NOT EXISTS items_user_id_idx ON items (user_id);
