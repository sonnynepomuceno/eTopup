-- =================================================================
-- eTopup Database Setup — Run this ONCE in Supabase SQL Editor
-- =================================================================

-- ENUMS
CREATE TYPE order_status AS ENUM ('pending_payment', 'paid', 'processing', 'fulfilled', 'failed', 'refunded');
CREATE TYPE fulfillment_method AS ENUM ('manual', 'api_unipin', 'api_smile');
CREATE TYPE points_tx_type AS ENUM ('earned', 'redeemed', 'expired', 'adjustment');

-- PROFILES (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  points_balance INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- GAMES
CREATE TABLE public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  image_url TEXT,
  description TEXT,
  player_id_label TEXT NOT NULL DEFAULT 'Player ID',
  player_id_format TEXT,
  server_id_required BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PRODUCTS (denominations)
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  diamonds INTEGER NOT NULL,
  price_php NUMERIC(10,2) NOT NULL,
  cost_php NUMERIC(10,2),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_game ON public.products(game_id) WHERE is_active = TRUE;

-- ORDERS
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  product_id UUID NOT NULL REFERENCES public.products(id),
  game_id UUID NOT NULL REFERENCES public.games(id),
  player_id TEXT NOT NULL,
  server_id TEXT,
  player_nickname TEXT,
  base_price_php NUMERIC(10,2) NOT NULL,
  points_discount_php NUMERIC(10,2) NOT NULL DEFAULT 0,
  final_price_php NUMERIC(10,2) NOT NULL,
  payment_provider TEXT DEFAULT 'paymongo',
  payment_session_id TEXT,
  payment_intent_id TEXT,
  payment_method TEXT,
  paid_at TIMESTAMPTZ,
  status order_status NOT NULL DEFAULT 'pending_payment',
  fulfillment_method fulfillment_method NOT NULL DEFAULT 'manual',
  fulfillment_ref TEXT,
  fulfilled_at TIMESTAMPTZ,
  fulfilled_by UUID REFERENCES public.profiles(id),
  points_earned INTEGER NOT NULL DEFAULT 0,
  points_redeemed INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created ON public.orders(created_at DESC);

-- POINTS TRANSACTIONS (audit log)
CREATE TABLE public.points_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  order_id UUID REFERENCES public.orders(id),
  type points_tx_type NOT NULL,
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_points_tx_user ON public.points_transactions(user_id);

-- ORDER NUMBER SEQUENCE
CREATE SEQUENCE order_number_seq START 1001;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'ET-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('order_number_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- UPDATED_AT TRIGGERS
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- POINTS ATOMIC OPERATIONS (RPC)
CREATE OR REPLACE FUNCTION award_points(
  p_user_id UUID,
  p_order_id UUID,
  p_amount INTEGER,
  p_description TEXT
) RETURNS INTEGER AS $$
DECLARE
  new_balance INTEGER;
BEGIN
  UPDATE profiles
  SET points_balance = points_balance + p_amount
  WHERE id = p_user_id
  RETURNING points_balance INTO new_balance;

  INSERT INTO points_transactions (user_id, order_id, type, amount, balance_after, description)
  VALUES (p_user_id, p_order_id, 'earned', p_amount, new_balance, p_description);

  RETURN new_balance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION redeem_points(
  p_user_id UUID,
  p_order_id UUID,
  p_amount INTEGER,
  p_description TEXT
) RETURNS INTEGER AS $$
DECLARE
  new_balance INTEGER;
  current_balance INTEGER;
BEGIN
  SELECT points_balance INTO current_balance FROM profiles WHERE id = p_user_id;

  IF current_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient points balance';
  END IF;

  UPDATE profiles
  SET points_balance = points_balance - p_amount
  WHERE id = p_user_id
  RETURNING points_balance INTO new_balance;

  INSERT INTO points_transactions (user_id, order_id, type, amount, balance_after, description)
  VALUES (p_user_id, p_order_id, 'redeemed', -p_amount, new_balance, p_description);

  RETURN new_balance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =================================================================
-- ROW LEVEL SECURITY
-- =================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.points_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins read all profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Public read games" ON public.games
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage games" ON public.games
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Public read active products" ON public.products
  FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admin manage products" ON public.products
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users read own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users read own points" ON public.points_transactions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage points" ON public.points_transactions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- =================================================================
-- SEED DATA — Mobile Legends
-- =================================================================

INSERT INTO games (slug, name, image_url, description, player_id_label, player_id_format, server_id_required, sort_order)
VALUES (
  'mobile-legends',
  'Mobile Legends: Bang Bang',
  '/images/games/mobile-legends.webp',
  'Top up Mobile Legends diamonds instantly. Enter your Player ID and Server ID to get started.',
  'Player ID',
  '^\d{7,10}$',
  TRUE,
  1
);

INSERT INTO products (game_id, name, diamonds, price_php, sort_order)
SELECT g.id, p.name, p.diamonds, p.price, p.sort_order
FROM games g, (VALUES
  ('11 Diamonds',    11,    20.00,  1),
  ('22 Diamonds',    22,    40.00,  2),
  ('56 Diamonds',    56,    100.00, 3),
  ('86 Diamonds',    86,    150.00, 4),
  ('172 Diamonds',   172,   300.00, 5),
  ('257 Diamonds',   257,   450.00, 6),
  ('344 Diamonds',   344,   600.00, 7),
  ('429 Diamonds',   429,   750.00, 8),
  ('514 Diamonds',   514,   900.00, 9),
  ('706 Diamonds',   706,   1250.00, 10),
  ('878 Diamonds',   878,   1500.00, 11),
  ('2010 Diamonds',  2010,  3500.00, 12),
  ('5532 Diamonds',  5532,  9500.00, 13)
) AS p(name, diamonds, price, sort_order)
WHERE g.slug = 'mobile-legends';
