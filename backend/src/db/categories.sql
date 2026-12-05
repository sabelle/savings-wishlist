CREATE TABLE IF NOT EXISTS wishlist_categories (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (name = btrim(name) AND char_length(name) BETWEEN 1 AND 60),
  UNIQUE (user_id, name)
);

CREATE UNIQUE INDEX IF NOT EXISTS wishlist_categories_name_idx
ON wishlist_categories (user_id, lower(name));

CREATE OR REPLACE FUNCTION seed_default_categories(owner_id integer) RETURNS void
LANGUAGE sql AS $$
  INSERT INTO wishlist_categories (user_id, name)
  SELECT owner_id, name FROM unnest(ARRAY[
    'Clothes', 'Shoes', 'Bags', 'Beauty', 'Tech', 'Home', 'Books & media',
    'Sports & outdoors', 'Toys & games', 'Other', 'Uncategorized'
  ]) AS names(name)
  ON CONFLICT DO NOTHING;
$$;

CREATE OR REPLACE FUNCTION seed_new_user_categories() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM seed_default_categories(NEW.id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER seed_new_user_categories
AFTER INSERT ON users FOR EACH ROW EXECUTE FUNCTION seed_new_user_categories();

CREATE OR REPLACE FUNCTION protect_default_category() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  -- Allow the foreign key to clean up categories if their account is deleted.
  IF OLD.name = 'Uncategorized' AND EXISTS (SELECT 1 FROM users WHERE id = OLD.user_id) THEN
    RAISE EXCEPTION 'Uncategorized cannot be removed.'
      USING ERRCODE = '23514', CONSTRAINT = 'wishlist_default_category_protected';
  END IF;
  RETURN OLD;
END;
$$;

CREATE OR REPLACE TRIGGER protect_default_category
BEFORE DELETE ON wishlist_categories FOR EACH ROW EXECUTE FUNCTION protect_default_category();

DO $$
BEGIN
  -- Backfill once, so rerunning setup does not bring back removed defaults.
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'items'::regclass AND conname = 'items_wishlist_category_fk'
  ) THEN
    PERFORM seed_default_categories(id) FROM users;
    UPDATE items SET category = 'Shoes' WHERE category = 'Shoes & bags';

    INSERT INTO wishlist_categories (user_id, name)
    SELECT DISTINCT user_id, category FROM items WHERE category IS NOT NULL
    ON CONFLICT DO NOTHING;

    UPDATE items AS item SET category = category_entry.name
    FROM wishlist_categories AS category_entry
    WHERE item.user_id = category_entry.user_id
      AND lower(item.category) = lower(category_entry.name)
      AND item.category <> category_entry.name;
  END IF;

  -- Upgrade the previous nullable category relationship and keep custom categories.
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'items'::regclass AND conname = 'items_wishlist_category_fk' AND confdeltype = 'd'
  ) THEN
    ALTER TABLE items DROP CONSTRAINT IF EXISTS items_wishlist_category_fk;

    INSERT INTO wishlist_categories (user_id, name)
    SELECT id, 'Uncategorized' FROM users
    ON CONFLICT DO NOTHING;

    UPDATE wishlist_categories SET name = 'Uncategorized'
    WHERE lower(name) = 'uncategorized' AND name <> 'Uncategorized';

    UPDATE items SET category = 'Uncategorized'
    WHERE category IS NULL OR (lower(category) = 'uncategorized' AND category <> 'Uncategorized');

    ALTER TABLE items
      ALTER COLUMN category SET DEFAULT 'Uncategorized',
      ALTER COLUMN category SET NOT NULL;
    ALTER TABLE items ADD CONSTRAINT items_wishlist_category_fk
      FOREIGN KEY (user_id, category) REFERENCES wishlist_categories (user_id, name)
      ON DELETE SET DEFAULT (category);
  END IF;
END;
$$;
