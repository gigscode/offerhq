import type { Currency } from './pricing'

// ── offer_applications ────────────────────────────────────────

export type ApplicationStatus =
  | 'new'
  | 'reviewing'
  | 'qualified'
  | 'contacted'
  | 'accepted'
  | 'declined'
  | 'converted'

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'new', 'reviewing', 'qualified', 'contacted', 'accepted', 'declined', 'converted',
]

export type PreviousPaidExperience = 'yes' | 'no' | 'sometimes'

export interface OfferApplication {
  id: string
  full_name: string
  email: string
  country: string
  currency: Currency
  profession: string
  current_service: string
  previous_paid_experience: PreviousPaidExperience
  target_customer: string
  selling_challenge: string
  desired_outcome: string
  paid_engagement_acknowledged: boolean
  application_status: ApplicationStatus
  admin_notes: string | null
  created_at: string
  updated_at: string
}

// ── offer_clients ─────────────────────────────────────────────

export type DeliveryStatus =
  | 'awaiting_payment'
  | 'onboarding'
  | 'in_progress'
  | 'awaiting_revision'
  | 'completed'
  | 'cancelled'

export const DELIVERY_STATUSES: DeliveryStatus[] = [
  'awaiting_payment', 'onboarding', 'in_progress',
  'awaiting_revision', 'completed', 'cancelled',
]

export interface OfferClient {
  id: string
  application_id: string
  full_name: string
  email: string
  country: string
  currency: Currency
  agreed_price: number
  upfront_amount: number
  balance_amount: number
  upfront_paid: boolean
  balance_paid: boolean
  project_start_date: string | null
  expected_completion_date: string | null
  delivery_status: DeliveryStatus
  created_at: string
  updated_at: string
}

// ── offer_payments ────────────────────────────────────────────

export type PaymentStage = 'upfront' | 'balance'
export type PaymentStatus = 'pending' | 'confirmed' | 'failed' | 'refunded'

export interface OfferPayment {
  id: string
  client_id: string
  amount: number
  currency: Currency
  payment_stage: PaymentStage
  payment_method: string | null
  payment_reference: string | null
  payment_status: PaymentStatus
  paid_at: string | null
  created_at: string
}

// ── Founding-client availability ──────────────────────────────

export interface FoundingAvailability {
  ngnRemaining: number
  usdRemaining: number
  ngnMax: number
  usdMax: number
}

// ── Admin dashboard stats ─────────────────────────────────────

export interface AdminStats {
  totalWorkbookDownloads: number
  totalApplications: number
  newApplications: number
  qualifiedProspects: number
  acceptedApplications: number
  convertedClients: number
  totalRevenue: { NGN: number; USD: number }
  outstandingBalance: { NGN: number; USD: number }
}
