# Database schema

The `public` schema contains all tables. Row-level security (RLS) is enabled on every table. A legacy `conversation_submissions` table from a previous campaign also remains in the database.

## `public.workbook_downloads`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key; `gen_random_uuid()` |
| `created_at` | `timestamptz` | Defaults to `now()` |
| `first_name` | `text` | Required; 1–100 chars |
| `email` | `text` | Required; unique (case-insensitive); normalised to lowercase |
| `email_updates_consent` | `boolean` | Defaults to `false` |

---

## `public.offer_applications`

Stores every application submitted via `/apply`.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `full_name` | `text` | 1–200 chars |
| `email` | `text` | Normalised to lowercase on insert |
| `country` | `text` | 1–100 chars |
| `currency` | `text` | `NGN` or `USD` |
| `profession` | `text` | 1–300 chars |
| `current_service` | `text` | 1–1000 chars |
| `previous_paid_experience` | `text` | `yes`, `no`, or `sometimes` |
| `target_customer` | `text` | 1–1000 chars |
| `selling_challenge` | `text` | 1–1000 chars |
| `desired_outcome` | `text` | 1–1000 chars |
| `paid_engagement_acknowledged` | `boolean` | Must be `true` to submit |
| `application_status` | `text` | `new` → `reviewing` → `qualified` → `contacted` → `accepted` → `declined` → `converted` |
| `admin_notes` | `text` | Nullable; private to admin |
| `created_at` | `timestamptz` | Defaults to `now()` |
| `updated_at` | `timestamptz` | Auto-updated on change |

**RLS:** anonymous role can INSERT only. Service role has full access.

---

## `public.offer_clients`

Created when an admin converts an accepted application.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `application_id` | `uuid` | References `offer_applications.id` |
| `full_name`, `email`, `country` | `text` | Copied from application |
| `currency` | `text` | `NGN` or `USD` |
| `agreed_price` | `numeric(12,2)` | Full agreed price |
| `upfront_amount` | `numeric(12,2)` | 70% (founding or standard) |
| `balance_amount` | `numeric(12,2)` | 30% |
| `upfront_paid` | `boolean` | Set by admin when payment is confirmed |
| `balance_paid` | `boolean` | Set by admin when payment is confirmed |
| `project_start_date` | `date` | Nullable |
| `expected_completion_date` | `date` | Nullable |
| `delivery_status` | `text` | `awaiting_payment` → `onboarding` → `in_progress` → `awaiting_revision` → `completed` / `cancelled` |
| `created_at`, `updated_at` | `timestamptz` | Auto-managed |

---

## `public.offer_payments`

Manual payment ledger. Never trust client-side input to mark payments confirmed.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `client_id` | `uuid` | References `offer_clients.id` |
| `amount` | `numeric(12,2)` | Positive |
| `currency` | `text` | `NGN` or `USD` |
| `payment_stage` | `text` | `upfront` or `balance` |
| `payment_method` | `text` | Nullable (e.g. "Bank transfer") |
| `payment_reference` | `text` | Nullable (e.g. transaction ID) |
| `payment_status` | `text` | `pending` → `confirmed` / `failed` / `refunded` |
| `paid_at` | `timestamptz` | Set when admin confirms |
| `created_at` | `timestamptz` | Defaults to `now()` |

---

## `public.admin_settings`

Key-value store for admin-configurable values.

| Key | Default | Description |
|---|---|---|
| `founding_ngn_max` | `3` | Max Nigerian founding-client slots |
| `founding_usd_max` | `3` | Max international founding-client slots |

---

## Migrations

| File | Description |
|---|---|
| `20261118…` | Create `conversation_submissions` (legacy) |
| `20261118214500…` | Add `contact_email` |
| `20261118220000…` | Remove required submission consent |
| `20261118230000…` | Prevent duplicate email submissions |
| `20261118240000…` | Grant service-role read |
| `20261120140000…` | Add keepalive function |
| `20261230000001_create_offer_tables.sql` | Add `offer_applications`, `offer_clients`, `offer_payments`, `admin_settings` |
