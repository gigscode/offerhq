-- ============================================================
-- Offer Development Sprint tables
-- ============================================================

-- ── offer_applications ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.offer_applications (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name                 text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 1 AND 200),
  email                     text NOT NULL CHECK (char_length(trim(email)) BETWEEN 3 AND 254),
  country                   text NOT NULL CHECK (char_length(trim(country)) BETWEEN 1 AND 100),
  currency                  text NOT NULL CHECK (currency IN ('NGN', 'USD')),
  profession                text NOT NULL CHECK (char_length(trim(profession)) BETWEEN 1 AND 300),
  current_service           text NOT NULL CHECK (char_length(trim(current_service)) BETWEEN 1 AND 1000),
  previous_paid_experience  text NOT NULL CHECK (previous_paid_experience IN ('yes', 'no', 'sometimes')),
  target_customer           text NOT NULL CHECK (char_length(trim(target_customer)) BETWEEN 1 AND 1000),
  selling_challenge         text NOT NULL CHECK (char_length(trim(selling_challenge)) BETWEEN 1 AND 1000),
  desired_outcome           text NOT NULL CHECK (char_length(trim(desired_outcome)) BETWEEN 1 AND 1000),
  paid_engagement_acknowledged boolean NOT NULL DEFAULT false,
  application_status        text NOT NULL DEFAULT 'new'
                              CHECK (application_status IN (
                                'new','reviewing','qualified','contacted',
                                'accepted','declined','converted'
                              )),
  admin_notes               text,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);

-- Normalise email on insert/update
CREATE OR REPLACE FUNCTION public.normalise_application_email()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.email := lower(trim(NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_normalise_application_email
  BEFORE INSERT OR UPDATE ON public.offer_applications
  FOR EACH ROW EXECUTE FUNCTION public.normalise_application_email();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_offer_applications_updated_at
  BEFORE UPDATE ON public.offer_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Index for admin queries
CREATE INDEX IF NOT EXISTS offer_applications_status_idx
  ON public.offer_applications (application_status, created_at DESC);

CREATE INDEX IF NOT EXISTS offer_applications_email_idx
  ON public.offer_applications (email);

-- ── offer_clients ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.offer_clients (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id          uuid NOT NULL REFERENCES public.offer_applications (id) ON DELETE RESTRICT,
  full_name               text NOT NULL,
  email                   text NOT NULL,
  country                 text NOT NULL,
  currency                text NOT NULL CHECK (currency IN ('NGN', 'USD')),
  agreed_price            numeric(12,2) NOT NULL CHECK (agreed_price > 0),
  upfront_amount          numeric(12,2) NOT NULL CHECK (upfront_amount > 0),
  balance_amount          numeric(12,2) NOT NULL CHECK (balance_amount >= 0),
  upfront_paid            boolean NOT NULL DEFAULT false,
  balance_paid            boolean NOT NULL DEFAULT false,
  project_start_date      date,
  expected_completion_date date,
  delivery_status         text NOT NULL DEFAULT 'awaiting_payment'
                            CHECK (delivery_status IN (
                              'awaiting_payment','onboarding','in_progress',
                              'awaiting_revision','completed','cancelled'
                            )),
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_offer_clients_updated_at
  BEFORE UPDATE ON public.offer_clients
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS offer_clients_application_id_idx
  ON public.offer_clients (application_id);

CREATE INDEX IF NOT EXISTS offer_clients_delivery_status_idx
  ON public.offer_clients (delivery_status, created_at DESC);

-- ── offer_payments ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.offer_payments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id        uuid NOT NULL REFERENCES public.offer_clients (id) ON DELETE RESTRICT,
  amount           numeric(12,2) NOT NULL CHECK (amount > 0),
  currency         text NOT NULL CHECK (currency IN ('NGN', 'USD')),
  payment_stage    text NOT NULL CHECK (payment_stage IN ('upfront', 'balance')),
  payment_method   text,
  payment_reference text,
  payment_status   text NOT NULL DEFAULT 'pending'
                     CHECK (payment_status IN ('pending', 'confirmed', 'failed', 'refunded')),
  paid_at          timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS offer_payments_client_id_idx
  ON public.offer_payments (client_id, created_at DESC);

-- ── admin_settings ────────────────────────────────────────────
-- Stores configurable values like founding-client allocation.
CREATE TABLE IF NOT EXISTS public.admin_settings (
  key        text PRIMARY KEY,
  value      text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_settings_updated_at
  BEFORE UPDATE ON public.admin_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed founding-client allocation defaults
INSERT INTO public.admin_settings (key, value) VALUES
  ('founding_ngn_max', '3'),
  ('founding_usd_max', '3')
ON CONFLICT (key) DO NOTHING;

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE public.offer_applications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_clients         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_payments        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings        ENABLE ROW LEVEL SECURITY;

-- Public anon role: insert only on offer_applications
CREATE POLICY anon_insert_applications ON public.offer_applications
  FOR INSERT TO anon
  WITH CHECK (true);

-- Service role (used by admin API routes): full access
CREATE POLICY service_role_all_applications ON public.offer_applications
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY service_role_all_clients ON public.offer_clients
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY service_role_all_payments ON public.offer_payments
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY service_role_all_settings ON public.admin_settings
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Grant anon the minimum needed
GRANT INSERT ON public.offer_applications TO anon;
GRANT USAGE ON SCHEMA public TO anon;
