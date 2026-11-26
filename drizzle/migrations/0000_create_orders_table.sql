CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  product_line TEXT NOT NULL,
  product_variant TEXT NOT NULL,
  packaging TEXT,
  with_message BOOLEAN NOT NULL DEFAULT false,
  qr_memory BOOLEAN NOT NULL DEFAULT false,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_date DATE NOT NULL,
  delivery_time TEXT NOT NULL,
  delivery_lat DOUBLE PRECISION NOT NULL,
  delivery_lng DOUBLE PRECISION NOT NULL,
  distance_km NUMERIC(8, 2) NOT NULL,
  subtotal INTEGER NOT NULL,
  shipping_fee INTEGER NOT NULL,
  total INTEGER NOT NULL,
  card_message TEXT NOT NULL DEFAULT '',
  qr_link TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  email_status TEXT NOT NULL DEFAULT 'not_configured',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;