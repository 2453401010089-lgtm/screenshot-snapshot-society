ALTER TABLE public.orders ADD COLUMN precise_distance_km DOUBLE PRECISION, ADD COLUMN store_lat DOUBLE PRECISION, ADD COLUMN store_lng DOUBLE PRECISION;
ALTER TABLE public.orders ADD CONSTRAINT order_total_consistency CHECK (subtotal >= 0 AND total = subtotal + shipping_fee), ADD CONSTRAINT order_shipping_consistency CHECK (precise_distance_km IS NULL OR (precise_distance_km >= 0 AND shipping_fee = CASE WHEN precise_distance_km <= 3 THEN 0 ELSE 15000 END)), ADD CONSTRAINT order_delivery_hours CHECK (delivery_time ~ '^(0[8-9]|1[0-9]|20):[0-5][0-9]$' OR delivery_time = '21:00');
CREATE TABLE public.geocode_cache (address_key TEXT PRIMARY KEY, result JSONB NOT NULL, expires_at TIMESTAMPTZ NOT NULL);
GRANT ALL ON public.geocode_cache TO service_role;
ALTER TABLE public.geocode_cache ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.geocode_rate_limit (provider TEXT PRIMARY KEY, next_at TIMESTAMPTZ NOT NULL);
GRANT ALL ON public.geocode_rate_limit TO service_role;
ALTER TABLE public.geocode_rate_limit ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.claim_geocode_slot() RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE claimed BOOLEAN;
BEGIN
 INSERT INTO public.geocode_rate_limit(provider,next_at) VALUES ('nominatim',clock_timestamp()+interval '1.1 second') ON CONFLICT(provider) DO UPDATE SET next_at=clock_timestamp()+interval '1.1 second' WHERE public.geocode_rate_limit.next_at <= clock_timestamp() RETURNING true INTO claimed;
 RETURN coalesce(claimed,false);
END; $$;
REVOKE ALL ON FUNCTION public.claim_geocode_slot() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_geocode_slot() TO service_role;