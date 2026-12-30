-- Homies PostgreSQL Schema, RLS Policies, Storage & Atomic RPCs (Synced with Supabase project xgloqphymcxpqilvflat)

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT coalesce(((auth.jwt() -> 'app_metadata' ->> 'admin')::boolean), false);
$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT,
  name TEXT NOT NULL DEFAULT 'Homies Customer',
  phone TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  membership TEXT NOT NULL DEFAULT 'FREE' CHECK (membership IN ('FREE', 'SMART_CARE', 'FAMILY_CARE_PLUS')),
  account_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (account_status IN ('ACTIVE', 'SUSPENDED')),
  addresses JSONB NOT NULL DEFAULT '[]'::jsonb,
  notifications JSONB NOT NULL DEFAULT '{"whatsapp": true, "sms": true}'::jsonb,
  health_card JSONB,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#0F766E',
  bg_color TEXT NOT NULL DEFAULT '#E7F5F2',
  subcategories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL REFERENCES public.categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  subcategory TEXT NOT NULL DEFAULT 'General Service',
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  base_price INTEGER NOT NULL CHECK (base_price >= 0),
  discounted_price INTEGER CHECK (discounted_price IS NULL OR discounted_price >= 0),
  duration INTEGER NOT NULL DEFAULT 60 CHECK (duration > 0),
  rating NUMERIC(3, 2) NOT NULL DEFAULT 4.80,
  review_count INTEGER NOT NULL DEFAULT 0,
  inclusions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  exclusions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  image_url TEXT,
  is_most_booked BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workers (
  id TEXT PRIMARY KEY,
  partner_ref TEXT UNIQUE,
  email TEXT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  alt_phone TEXT,
  city TEXT NOT NULL DEFAULT 'Prayagraj',
  pincode TEXT NOT NULL,
  areas TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  service_pincodes TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  primary_category TEXT NOT NULL,
  categories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  skills TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  subskills TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  experience TEXT NOT NULL DEFAULT '1-3',
  has_own_tools BOOLEAN NOT NULL DEFAULT true,
  id_type TEXT NOT NULL DEFAULT 'Aadhaar',
  aadhaar_last4 TEXT NOT NULL,
  pan_masked TEXT,
  bank_last4 TEXT NOT NULL,
  ifsc_code TEXT NOT NULL,
  upi_id TEXT,
  aadhaar_doc_name TEXT NOT NULL,
  aadhaar_doc_path TEXT,
  pan_doc_name TEXT,
  pan_doc_path TEXT,
  jobs INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 0,
  wallet_balance INTEGER NOT NULL DEFAULT 0,
  kyc_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (kyc_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
  kyc_rejection_reason TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  kyc_reviewed_by TEXT,
  kyc_reviewed_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  service_name TEXT NOT NULL,
  service_category TEXT NOT NULL,
  service_image TEXT,
  status TEXT NOT NULL DEFAULT 'BOOKING_CONFIRMED' CHECK (
    status IN (
      'BOOKING_CONFIRMED', 'TECHNICIAN_ASSIGNED', 'ON_THE_WAY',
      'JOB_STARTED', 'JOB_COMPLETED', 'PAYMENT_SETTLED',
      'CANCELLED', 'DISPUTE', 'DISPUTED'
    )
  ),
  worker_id TEXT,
  worker_name TEXT,
  worker_phone TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  address JSONB NOT NULL,
  coverage_checked_at TIMESTAMPTZ,
  scheduled_at TEXT NOT NULL,
  notes TEXT,
  admin_note TEXT,
  payment_method TEXT NOT NULL DEFAULT 'CASH',
  payment_status TEXT NOT NULL DEFAULT 'PAY_ON_COMPLETION',
  total_amount INTEGER NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  start_otp TEXT,
  end_otp TEXT,
  start_otp_attempts INTEGER NOT NULL DEFAULT 0,
  end_otp_attempts INTEGER NOT NULL DEFAULT 0,
  before_photo_url TEXT,
  after_photo_url TEXT,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  kyc_required BOOLEAN DEFAULT false,
  updated_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.booking_idempotency (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  booking_id TEXT NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.platform_settings (
  id TEXT PRIMARY KEY,
  platform_name TEXT NOT NULL DEFAULT 'Homies',
  city TEXT NOT NULL DEFAULT 'Prayagraj',
  commission TEXT NOT NULL DEFAULT '25',
  service_radius TEXT NOT NULL DEFAULT '10',
  min_payout TEXT NOT NULL DEFAULT '500',
  max_discount TEXT NOT NULL DEFAULT '30',
  auto_assign BOOLEAN NOT NULL DEFAULT true,
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  support_email TEXT NOT NULL DEFAULT 'rayaraservices@gmail.com',
  support_phone TEXT NOT NULL DEFAULT '+91 91980 65478',
  notifs JSONB NOT NULL DEFAULT '{"newBooking": true, "kycSubmission": true, "disputeRaised": true, "payoutProcessed": false, "systemAlert": true, "dailyReport": false}'::jsonb,
  membership_plans JSONB,
  coupons JSONB,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dead_letter_queue (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  correlation_id TEXT,
  payload_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'FAILED' CHECK (status IN ('FAILED', 'RETRYING', 'RESOLVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  next_retry_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (lower(email)) WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_categories_sort_active ON public.categories (sort_order ASC, is_active);
CREATE INDEX IF NOT EXISTS idx_services_category_active ON public.services (category, is_active);
CREATE INDEX IF NOT EXISTS idx_services_most_booked ON public.services (is_most_booked, is_active);
CREATE INDEX IF NOT EXISTS idx_workers_kyc_available ON public.workers (kyc_status, is_available);
CREATE INDEX IF NOT EXISTS idx_workers_skills_gin ON public.workers USING GIN (skills);
CREATE INDEX IF NOT EXISTS idx_workers_categories_gin ON public.workers USING GIN (categories);
CREATE INDEX IF NOT EXISTS idx_bookings_user_created ON public.bookings (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_worker_created ON public.bookings (worker_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON public.bookings (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_open_dispatch ON public.bookings (service_category, created_at DESC)
  WHERE status = 'BOOKING_CONFIRMED' AND worker_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_booking_idempotency_booking ON public.booking_idempotency (booking_id);
CREATE INDEX IF NOT EXISTS idx_dlq_created ON public.dead_letter_queue (created_at DESC);

-- RLS Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_idempotency ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dead_letter_queue ENABLE ROW LEVEL SECURITY;
