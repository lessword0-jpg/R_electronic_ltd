CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  category TEXT NOT NULL CHECK (
    category IN ('TV & Entertainment', 'Audio & Radio', 'Power & Lighting')
  ),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 1 AND 600),
  price INTEGER NOT NULL CHECK (price > 0),
  image_url TEXT NOT NULL,
  badge TEXT CHECK (badge IS NULL OR char_length(badge) <= 40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';

INSERT INTO products (id, name, category, description, price, image_url, badge)
VALUES
  ('1', 'Smart TV 43” Full HD', 'TV & Entertainment', 'A 43-inch Full HD smart television for everyday home entertainment.', 285000, 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85', 'Bestseller'),
  ('2', 'Portable Bluetooth Speaker', 'Audio & Radio', 'A portable Bluetooth speaker for wireless listening at home or on the go.', 48000, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85', 'New arrival'),
  ('3', 'Solar Power Kit', 'Power & Lighting', 'A solar power kit for home lighting and everyday energy needs.', 195000, 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=85', NULL),
  ('4', 'Wireless Headphones', 'Audio & Radio', 'Wireless headphones for personal listening at home or while travelling.', 72000, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', 'Just in'),
  ('5', '32” Smart TV', 'TV & Entertainment', 'A compact smart television for everyday entertainment.', 205000, 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=85', 'Fresh pick'),
  ('6', 'Rechargeable LED Lamp', 'Power & Lighting', 'A rechargeable LED lamp for portable light around the home.', 18000, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85', 'New arrival')
ON CONFLICT (id) DO UPDATE
SET description = EXCLUDED.description
WHERE products.description = '';
