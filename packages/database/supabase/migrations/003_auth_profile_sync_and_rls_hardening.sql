-- Migration 003: Automatic auth.users -> public.profiles sync trigger, backfill, column privilege guards & server RPC lockdown

CREATE SCHEMA IF NOT EXISTS homies_internal;
REVOKE ALL ON SCHEMA homies_internal FROM PUBLIC, anon, authenticated;

-- Automatically create/sync a customer profile row whenever a user signs up via Email, Google OAuth, or Mobile
CREATE OR REPLACE FUNCTION homies_internal.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_name TEXT;
  v_photo TEXT;
BEGIN
  v_name := coalesce(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(split_part(coalesce(NEW.email, ''), '@', 1), ''),
    'Homies Customer'
  );
  v_photo := coalesce(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'photoURL'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'picture'), ''),
    ''
  );

  INSERT INTO public.profiles (
    id, email, name, phone, photo_url, membership, account_status, created_at, updated_at
  )
  VALUES (
    NEW.id::text,
    NEW.email,
    v_name,
    coalesce(NEW.phone, ''),
    v_photo,
    'FREE',
    'ACTIVE',
    coalesce(NEW.created_at, now()),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = coalesce(NULLIF(EXCLUDED.email, ''), public.profiles.email),
    photo_url = CASE
      WHEN coalesce(public.profiles.photo_url, '') = '' THEN EXCLUDED.photo_url
      ELSE public.profiles.photo_url
    END,
    updated_at = now();

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION homies_internal.handle_new_auth_user();

-- Backfill any existing auth.users rows that do not yet have a public.profiles row
INSERT INTO public.profiles (
  id, email, name, phone, photo_url, membership, account_status, created_at, updated_at
)
SELECT
  u.id::text,
  u.email,
  coalesce(
    NULLIF(trim(u.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(u.raw_user_meta_data ->> 'name'), ''),
    NULLIF(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Homies Customer'
  ),
  coalesce(u.phone, ''),
  coalesce(
    NULLIF(trim(u.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(trim(u.raw_user_meta_data ->> 'photoURL'), ''),
    NULLIF(trim(u.raw_user_meta_data ->> 'picture'), ''),
    ''
  ),
  'FREE',
  'ACTIVE',
  coalesce(u.created_at, now()),
  now()
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- Prevent direct PostgREST authenticated updates from self-escalating membership or suspension status
CREATE OR REPLACE FUNCTION homies_internal.guard_profile_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_is_admin BOOLEAN;
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    v_is_admin := coalesce(((auth.jwt() -> 'app_metadata' ->> 'admin')::boolean), false);
    IF NOT v_is_admin THEN
      NEW.membership := OLD.membership;
      NEW.account_status := OLD.account_status;
      NEW.admin_notes := OLD.admin_notes;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_profiles_guard_privileged ON public.profiles;
CREATE TRIGGER trg_profiles_guard_privileged
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION homies_internal.guard_profile_privileged_columns();

-- Prevent direct PostgREST authenticated updates from self-approving KYC or modifying wallet/jobs/rating
CREATE OR REPLACE FUNCTION homies_internal.guard_worker_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_is_admin BOOLEAN;
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    v_is_admin := coalesce(((auth.jwt() -> 'app_metadata' ->> 'admin')::boolean), false);
    IF NOT v_is_admin THEN
      NEW.kyc_status := OLD.kyc_status;
      NEW.kyc_rejection_reason := OLD.kyc_rejection_reason;
      NEW.kyc_reviewed_by := OLD.kyc_reviewed_by;
      NEW.kyc_reviewed_at := OLD.kyc_reviewed_at;
      NEW.jobs := OLD.jobs;
      NEW.rating := OLD.rating;
      NEW.wallet_balance := OLD.wallet_balance;
      NEW.partner_ref := OLD.partner_ref;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_workers_guard_privileged ON public.workers;
CREATE TRIGGER trg_workers_guard_privileged
  BEFORE UPDATE ON public.workers
  FOR EACH ROW
  EXECUTE FUNCTION homies_internal.guard_worker_privileged_columns();

-- Lock server-only transactional RPCs to service_role (called by Next.js server routes)
REVOKE ALL ON FUNCTION public.create_booking_atomic(text, text, text, text, text, text, text, text, text, text, text, text, jsonb, timestamp with time zone, text, text, text, text, integer, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_booking_atomic(text, text, text, text, text, text, text, text, text, text, text, text, jsonb, timestamp with time zone, text, text, text, text, integer, text, text) TO service_role;

REVOKE ALL ON FUNCTION public.claim_open_booking(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_open_booking(text, text) TO service_role;

REVOKE ALL ON FUNCTION public.transition_booking_with_otp(text, text, boolean, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_booking_with_otp(text, text, boolean, text, text) TO service_role;

REVOKE ALL ON FUNCTION public.submit_booking_review(text, text, text, text, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_booking_review(text, text, text, text, integer, text) TO service_role;
