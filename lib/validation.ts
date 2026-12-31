/**
 * Shared validation functions used on both client and server.
 * No dependencies — keep it portable.
 */

export function isValidEmail(email: string): boolean {
  const v = email.trim()
  return v.length >= 3 && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function trimmed(value: string): string {
  return value.trim()
}

export function inRange(value: string, min: number, max: number): boolean {
  const len = value.trim().length
  return len >= min && len <= max
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Validates an application form submission from the API route. */
export interface ApplicationInput {
  fullName: string
  email: string
  country: string
  currency: string
  profession: string
  currentService: string
  previousPaidExperience: string
  targetCustomer: string
  sellingChallenge: string
  desiredOutcome: string
  paidEngagementAcknowledged: boolean
}

export type ValidationResult =
  | { ok: true; data: ApplicationInput }
  | { ok: false; error: string; field?: string }

export function validateApplicationInput(body: unknown): { ok: true; data: ApplicationInput } | { ok: false; error: string; field?: string } {
  if (!isRecord(body)) {
    return { ok: false, error: 'Please check your details and try again.' }
  }

  const checks: Array<[keyof ApplicationInput, string, number, number]> = [
    ['fullName',        'Please enter your full name.',                           1,  200],
    ['country',         'Please select your country.',                             1,  100],
    ['profession',      'Please describe your current profession or skill.',       1,  300],
    ['currentService',  'Please describe the service you offer.',                  1, 1000],
    ['targetCustomer',  'Please describe who you would like to serve.',            1, 1000],
    ['sellingChallenge','Please describe your biggest difficulty selling.',         1, 1000],
    ['desiredOutcome',  'Please describe what you hope to achieve.',               1, 1000],
  ]

  for (const [field, msg, min, max] of checks) {
    const val = body[field]
    if (typeof val !== 'string' || !inRange(val, min, max)) {
      return { ok: false, error: msg, field }
    }
  }

  if (typeof body.email !== 'string' || !isValidEmail(body.email)) {
    return { ok: false, error: 'Please enter a valid email address.', field: 'email' }
  }

  if (body.currency !== 'NGN' && body.currency !== 'USD') {
    return { ok: false, error: 'Please select a preferred currency.', field: 'currency' }
  }

  const validExp = ['yes', 'no', 'sometimes']
  if (typeof body.previousPaidExperience !== 'string' || !validExp.includes(body.previousPaidExperience)) {
    return { ok: false, error: 'Please answer whether people have paid you for this skill.', field: 'previousPaidExperience' }
  }

  if (body.paidEngagementAcknowledged !== true) {
    return { ok: false, error: 'Please confirm you understand this is a paid engagement.', field: 'paidEngagementAcknowledged' }
  }

  return {
    ok: true,
    data: {
      fullName: trimmed(body.fullName as string),
      email: normaliseEmail(body.email as string),
      country: trimmed(body.country as string),
      currency: body.currency as string,
      profession: trimmed(body.profession as string),
      currentService: trimmed(body.currentService as string),
      previousPaidExperience: body.previousPaidExperience as string,
      targetCustomer: trimmed(body.targetCustomer as string),
      sellingChallenge: trimmed(body.sellingChallenge as string),
      desiredOutcome: trimmed(body.desiredOutcome as string),
      paidEngagementAcknowledged: true,
    },
  }
}
