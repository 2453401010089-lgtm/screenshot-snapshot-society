ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS address_detail text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS message_font text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS items jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS idempotency_key text,
  ADD COLUMN IF NOT EXISTS lookup_token text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_idempotency_key_unique'
  ) THEN
    ALTER TABLE public.orders ADD CONSTRAINT orders_idempotency_key_unique UNIQUE (idempotency_key);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_lookup_token_unique'
  ) THEN
    ALTER TABLE public.orders ADD CONSTRAINT orders_lookup_token_unique UNIQUE (lookup_token);
  END IF;
END $$;