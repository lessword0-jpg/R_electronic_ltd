CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  category TEXT NOT NULL CHECK (
    category IN ('TV & Entertainment', 'Audio & Radio', 'Power & Lighting')
  ),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 1 AND 600),
  price INTEGER NOT NULL CHECK (price > 0),
  image_url TEXT NOT NULL,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  badge TEXT CHECK (badge IS NULL OR char_length(badge) <= 40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE;

INSERT INTO products (
  id, name, category, description, price, image_url, is_new_arrival, badge
)
VALUES
  ('1', 'Smart TV 43” Full HD', 'TV & Entertainment', 'A 43-inch Full HD smart television for everyday home entertainment.', 285000, 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85', FALSE, 'Bestseller'),
  ('2', 'Portable Bluetooth Speaker', 'Audio & Radio', 'A portable Bluetooth speaker for wireless listening at home or on the go.', 48000, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85', TRUE, 'New arrival'),
  ('3', 'Solar Power Kit', 'Power & Lighting', 'A solar power kit for home lighting and everyday energy needs.', 195000, 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=85', FALSE, NULL),
  ('4', 'Wireless Headphones', 'Audio & Radio', 'Wireless headphones for personal listening at home or while travelling.', 72000, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', TRUE, 'Just in'),
  ('5', '32” Smart TV', 'TV & Entertainment', 'A compact smart television for everyday entertainment.', 205000, 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=85', TRUE, 'Fresh pick'),
  ('6', 'Rechargeable LED Lamp', 'Power & Lighting', 'A rechargeable LED lamp for portable light around the home.', 18000, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85', TRUE, 'New arrival')
ON CONFLICT (id) DO UPDATE
SET description = EXCLUDED.description
WHERE products.description = '';

CREATE TABLE IF NOT EXISTS product_media (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL CHECK (char_length(media_url) BETWEEN 1 AND 2048),
  position INTEGER NOT NULL CHECK (position BETWEEN 0 AND 10)
);

CREATE INDEX IF NOT EXISTS product_media_product_position_idx
  ON product_media (product_id, position);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL CHECK (char_length(customer_name) BETWEEN 1 AND 120),
  customer_phone TEXT NOT NULL CHECK (char_length(customer_phone) BETWEEN 7 AND 40),
  total_amount BIGINT NOT NULL CHECK (total_amount > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'completed', 'cancelled')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS orders_created_at_idx
  ON orders (created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  unit_price INTEGER NOT NULL CHECK (unit_price > 0),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99)
);

CREATE INDEX IF NOT EXISTS order_items_order_id_idx
  ON order_items (order_id);
