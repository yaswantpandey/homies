-- Migration 002: Remove seeded fake service ratings/reviews, add verified customer reviews table & atomic RPC

ALTER TABLE public.services ALTER COLUMN rating SET DEFAULT 0.00;
ALTER TABLE public.workers ALTER COLUMN rating SET DEFAULT 0.00;

-- Reset unverified seeded ratings/review counts to honest zero values until verified bookings are reviewed
UPDATE public.services
SET rating = 0.00,
    review_count = 0,
    updated_at = now();

UPDATE public.platform_settings
SET platform_name = 'Homies',
    support_email = 'rayaraservices@gmail.com',
    support_phone = '+91 91980 65478',
    updated_at = now()
WHERE id = 'platform';

CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  service_id TEXT NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  worker_id TEXT REFERENCES public.workers(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Verified Customer',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT true,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_service_visible
  ON public.reviews (service_id, is_visible, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_user_created
  ON public.reviews (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_worker_visible
  ON public.reviews (worker_id, is_visible, created_at DESC)
  WHERE worker_id IS NOT NULL;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS reviews_select ON public.reviews;
CREATE POLICY reviews_select ON public.reviews
  FOR SELECT TO anon, authenticated
  USING (
    is_visible = true
    OR (SELECT auth.uid())::text = user_id
    OR (SELECT public.is_admin())
  );

DROP POLICY IF EXISTS reviews_insert ON public.reviews;
CREATE POLICY reviews_insert ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid())::text = user_id
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.user_id = (SELECT auth.uid())::text
        AND b.status IN ('JOB_COMPLETED', 'PAYMENT_SETTLED')
    )
  );

DROP POLICY IF EXISTS reviews_update ON public.reviews;
CREATE POLICY reviews_update ON public.reviews
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS reviews_delete ON public.reviews;
CREATE POLICY reviews_delete ON public.reviews
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE OR REPLACE FUNCTION public.submit_booking_review(
  p_review_id TEXT,
  p_booking_id TEXT,
  p_user_id TEXT,
  p_author_name TEXT,
  p_rating INTEGER,
  p_comment TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_review public.reviews%ROWTYPE;
  v_existing_id TEXT;
  v_svc_avg NUMERIC(3, 2);
  v_svc_cnt INTEGER;
  v_wrk_avg NUMERIC(3, 2);
BEGIN
  IF p_rating IS NULL OR p_rating < 1 OR p_rating > 5 THEN
    RETURN jsonb_build_object('ok', false, 'status', 400, 'error', 'Rating must be between 1 and 5 stars');
  END IF;

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'status', 404, 'error', 'Booking not found');
  END IF;

  IF v_booking.user_id IS DISTINCT FROM p_user_id THEN
    RETURN jsonb_build_object('ok', false, 'status', 403, 'error', 'Only the booking customer can leave a review');
  END IF;

  IF v_booking.status NOT IN ('JOB_COMPLETED', 'PAYMENT_SETTLED') THEN
    RETURN jsonb_build_object('ok', false, 'status', 409, 'error', 'Complete the service before submitting a review');
  END IF;

  SELECT id INTO v_existing_id
  FROM public.reviews
  WHERE booking_id = p_booking_id;

  IF FOUND THEN
    RETURN jsonb_build_object('ok', false, 'status', 409, 'error', 'You have already reviewed this booking');
  END IF;

  INSERT INTO public.reviews (
    id, booking_id, service_id, worker_id, user_id,
    author_name, rating, comment, is_verified, is_visible, created_at, updated_at
  )
  VALUES (
    p_review_id, p_booking_id, v_booking.service_id, v_booking.worker_id, p_user_id,
    coalesce(NULLIF(trim(p_author_name), ''), 'Verified Customer'),
    p_rating, coalesce(trim(p_comment), ''),
    true, true, now(), now()
  )
  RETURNING * INTO v_review;

  SELECT
    coalesce(ROUND(AVG(rating)::numeric, 2), 0.00),
    COUNT(*)::integer
  INTO v_svc_avg, v_svc_cnt
  FROM public.reviews
  WHERE service_id = v_booking.service_id AND is_visible = true;

  UPDATE public.services
  SET rating = v_svc_avg,
      review_count = v_svc_cnt,
      updated_at = now()
  WHERE id = v_booking.service_id;

  IF v_booking.worker_id IS NOT NULL THEN
    SELECT coalesce(ROUND(AVG(rating)::numeric, 2), 0.00)
    INTO v_wrk_avg
    FROM public.reviews
    WHERE worker_id = v_booking.worker_id AND is_visible = true;

    UPDATE public.workers
    SET rating = v_wrk_avg,
        updated_at = now()
    WHERE id = v_booking.worker_id;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'status', 201,
    'review', to_jsonb(v_review),
    'serviceRating', v_svc_avg,
    'serviceReviewCount', v_svc_cnt
  );
END;
$function$;
