-- Seed Mobile Legends game
INSERT INTO games (slug, name, image_url, description, player_id_label, player_id_format, server_id_required, sort_order)
VALUES (
  'mobile-legends',
  'Mobile Legends: Bang Bang',
  '/images/games/mobile_legend.jpg',
  'Top up Mobile Legends diamonds instantly. Enter your Player ID and Server ID to get started.',
  'Player ID',
  '^\d{7,10}$',
  TRUE,
  1
);

-- Seed ML diamond denominations (real PH prices)
-- price_php = what you sell to customer (retail price)
-- cost_php  = what you pay to buy from supplier (Codashop/wholesale price)
-- profit    = price_php - cost_php - PayMongo fee (~2.5%)
INSERT INTO products (game_id, name, description, diamonds, price_php, cost_php, sort_order)
SELECT g.id, p.name, p.description, p.diamonds, p.price, p.cost, p.sort_order
FROM games g, (VALUES
  ('5 Diamonds',     NULL,                5,    6.50,    5.50,   1),
  ('11 Diamonds',    '10 + 1 Bonus',     11,   13.00,   10.64,  2),
  ('22 Diamonds',    '20 + 2 Bonus',     22,   26.00,   21.28,  3),
  ('56 Diamonds',    '51 + 5 Bonus',     56,   65.00,   53.20,  4),
  ('112 Diamonds',   '102 + 10 Bonus',   112,  130.00,  106.40, 5),
  ('223 Diamonds',   '203 + 20 Bonus',   223,  260.00,  212.80, 6),
  ('336 Diamonds',   '303 + 33 Bonus',   336,  390.00,  319.20, 7),
  ('570 Diamonds',   '504 + 66 Bonus',   570,  650.00,  532.00, 8),
  ('1163 Diamonds',  '1007 + 156 Bonus', 1163, 1300.00, 1064.00, 9),
  ('2398 Diamonds',  '2015 + 383 Bonus', 2398, 2240.00, 2128.00, 10),
  ('6042 Diamonds',  '5035 + 1007 Bonus',6042, 5600.00, 5320.00, 11)
) AS p(name, description, diamonds, price, cost, sort_order)
WHERE g.slug = 'mobile-legends';
