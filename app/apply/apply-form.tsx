'use client'

import { useState } from 'react'
import { track as vaTrack } from '@vercel/analytics/react'
import { ArrowRight, ArrowUpRight, Check, LockKeyhole } from 'lucide-react'
import { isValidEmail } from '@/lib/validation'

function track(event: string, props?: Record<string, string>) {
  try { vaTrack(event, props) } catch { /* analytics blocked or not loaded */ }
}

type Currency = 'NGN' | 'USD'

interface FormState {
  fullName: string
  email: string
  country: string
  currency: Currency | ''
  profession: string
  currentService: string
  previousPaidExperience: 'yes' | 'no' | 'sometimes' | ''
  targetCustomer: string
  sellingChallenge: string
  desiredOutcome: string
  paidEngagementAcknowledged: boolean
}

const INITIAL: FormState = {
  fullName: '',
  email: '',
  country: '',
  currency: '',
  profession: '',
  currentService: '',
  previousPaidExperience: '',
  targetCustomer: '',
  sellingChallenge: '',
  desiredOutcome: '',
  paidEngagementAcknowledged: false,
}

function FieldError({ message }: { message: string }) {
  return (
    <p className="apply-field-error" role="alert">
      {message}
    </p>
  )
}

export default function ApplyForm() {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => { const next = { ...prev }; delete next[key]; return next })
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {}

    if (!form.fullName.trim()) e.fullName = 'Please enter your full name.'
    if (!isValidEmail(form.email)) e.email = 'Please enter a valid email address.'
    if (!form.country.trim()) e.country = 'Please enter your country.'
    if (!form.currency) e.currency = 'Please select a preferred currency.'
    if (!form.profession.trim()) e.profession = 'Please describe your current profession or skill.'
    if (!form.currentService.trim()) e.currentService = 'Please describe the service you currently offer.'
    if (!form.previousPaidExperience) e.previousPaidExperience = 'Please answer whether people have paid you for this skill.'
    if (!form.targetCustomer.trim()) e.targetCustomer = 'Please describe who you would like to serve.'
    if (!form.sellingChallenge.trim()) e.sellingChallenge = 'Please describe your biggest difficulty selling your service.'
    if (!form.desiredOutcome.trim()) e.desiredOutcome = 'Please describe what you hope to achieve from the Sprint.'
    if (!form.paidEngagementAcknowledged) e.paidEngagementAcknowledged = 'Please confirm you understand this is a paid engagement.'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError('')

    if (!validate()) {
      const firstError = document.querySelector('.apply-field-error')
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName:                   form.fullName.trim(),
          email:                      form.email.trim(),
          country:                    form.country.trim(),
          currency:                   form.currency,
          profession:                 form.profession.trim(),
          currentService:             form.currentService.trim(),
          previousPaidExperience:     form.previousPaidExperience,
          targetCustomer:             form.targetCustomer.trim(),
          sellingChallenge:           form.sellingChallenge.trim(),
          desiredOutcome:             form.desiredOutcome.trim(),
          paidEngagementAcknowledged: form.paidEngagementAcknowledged,
        }),
      })

      const result: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        const message =
          typeof result === 'object' && result !== null && 'error' in result && typeof (result as Record<string, unknown>).error === 'string'
            ? (result as Record<string, unknown>).error as string
            : 'We could not submit your application. Please try again.'
        setServerError(message)
        return
      }

      setSubmitted(true)
      track('sprint_application_completed')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setServerError('Something went wrong. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <main className="apply-page">
        <a className="apply-back-link" href="/">
          OfferHQ <span>/</span> Home
        </a>
        <div className="apply-success" role="status" aria-live="polite">
          <div className="apply-success-icon">
            <Check size={22} aria-hidden="true" />
          </div>
          <span className="small-label">APPLICATION RECEIVED</span>
          <h1>Your application is in.</h1>
          <p>
            Thank you for applying for the Offer Development Sprint. We read every application carefully.
          </p>
          <p>
            You can expect to hear back within a few days. We will reach out to your email address to discuss next steps. Applying does not guarantee acceptance and does not create any payment obligation at this stage.
          </p>
          <p>
            While you wait, the free workbook is a good place to start thinking through your skill and your offer.
          </p>
          <a className="button button-dark" href="/">
            Back to the home page <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="apply-page">
      <a className="apply-back-link" href="/">
        OfferHQ <span>/</span> Home
      </a>

      <div className="apply-layout">
        <div className="apply-intro">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> OLAJIDE IGBALAYE <span className="eyebrow-divider">/</span> OFFER DEVELOPMENT SPRINT
          </div>
          <h1>Apply for the Offer Development Sprint</h1>
          <p>
            This is a 1-on-1, done-with-you service for skilled professionals who already have paying evidence but struggle to package and sell what they offer. Applications take about five minutes.
          </p>
          <div className="apply-what-happens">
            <span className="small-label">WHAT HAPPENS NEXT</span>
            <ol className="apply-steps-list">
              <li>We read your application and get back to you within a few days.</li>
              <li>If we are a good fit, we confirm pricing and next steps over email.</li>
              <li>You pay 70% upfront to begin. The 30% balance is due before final deliverables are released.</li>
              <li>We work together over 7 to 14 days to build your offer.</li>
            </ol>
          </div>
          <p className="apply-no-obligation">
            <LockKeyhole size={13} aria-hidden="true" /> Applying does not create a payment obligation.
          </p>
        </div>

        <form className="apply-form-card" onSubmit={handleSubmit} noValidate>
          <div className="apply-form-header">
            <span className="small-label">YOUR APPLICATION</span>
            <h2>Tell us about your work</h2>
          </div>

          {/* Full name */}
          <div className="apply-field">
            <label htmlFor="apply-fullname">Full name</label>
            <input
              id="apply-fullname"
              type="text"
              autoComplete="name"
              maxLength={200}
              required
              placeholder="Your full name"
              value={form.fullName}
              onChange={(e) => set('fullName', e.target.value)}
            />
            {errors.fullName && <FieldError message={errors.fullName} />}
          </div>

          {/* Email */}
          <div className="apply-field">
            <label htmlFor="apply-email">Email address</label>
            <input
              id="apply-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
            />
            {errors.email && <FieldError message={errors.email} />}
          </div>

          {/* Country */}
          <div className="apply-field">
            <label htmlFor="apply-country">Country</label>
            <input
              id="apply-country"
              type="text"
              autoComplete="country-name"
              maxLength={100}
              required
              placeholder="Your country"
              value={form.country}
              onChange={(e) => set('country', e.target.value)}
            />
            {errors.country && <FieldError message={errors.country} />}
          </div>

          {/* Currency */}
          <div className="apply-field">
            <label htmlFor="apply-currency">Preferred currency</label>
            <div className="apply-select-wrap">
              <select
                id="apply-currency"
                required
                value={form.currency}
                onChange={(e) => set('currency', e.target.value as Currency)}
              >
                <option value="">Select a currency</option>
                <option value="NGN">Nigerian Naira (₦)</option>
                <option value="USD">US Dollar ($)</option>
              </select>
            </div>
            {errors.currency && <FieldError message={errors.currency} />}
          </div>

          {/* Profession */}
          <div className="apply-field">
            <label htmlFor="apply-profession">Current profession or skill</label>
            <input
              id="apply-profession"
              type="text"
              maxLength={300}
              required
              placeholder="e.g. Accountant, UX designer, fitness coach"
              value={form.profession}
              onChange={(e) => set('profession', e.target.value)}
            />
            {errors.profession && <FieldError message={errors.profession} />}
          </div>

          {/* Current service */}
          <div className="apply-field">
            <label htmlFor="apply-service">What service do you currently offer?</label>
            <textarea
              id="apply-service"
              rows={3}
              maxLength={1000}
              required
              placeholder="Describe what you do and who you do it for"
              value={form.currentService}
              onChange={(e) => set('currentService', e.target.value)}
            />
            {errors.currentService && <FieldError message={errors.currentService} />}
          </div>

          {/* Previous paid experience */}
          <fieldset className="apply-fieldset">
            <legend>Have people paid you for this skill before?</legend>
            <div className="apply-radio-group">
              {(['yes', 'no', 'sometimes'] as const).map((val) => (
                <label key={val} className="apply-radio-label">
                  <input
                    type="radio"
                    name="previousPaidExperience"
                    value={val}
                    checked={form.previousPaidExperience === val}
                    onChange={() => set('previousPaidExperience', val)}
                  />
                  <span>{val === 'yes' ? 'Yes' : val === 'no' ? 'Not yet' : 'Sometimes'}</span>
                </label>
              ))}
            </div>
            {errors.previousPaidExperience && <FieldError message={errors.previousPaidExperience} />}
          </fieldset>

          {/* Target customer */}
          <div className="apply-field">
            <label htmlFor="apply-target">Who would you like to serve?</label>
            <textarea
              id="apply-target"
              rows={3}
              maxLength={1000}
              required
              placeholder="Describe the type of person or business you want to work with"
              value={form.targetCustomer}
              onChange={(e) => set('targetCustomer', e.target.value)}
            />
            {errors.targetCustomer && <FieldError message={errors.targetCustomer} />}
          </div>

          {/* Selling challenge */}
          <div className="apply-field">
            <label htmlFor="apply-challenge">What is your biggest difficulty selling your service?</label>
            <textarea
              id="apply-challenge"
              rows={3}
              maxLength={1000}
              required
              placeholder="Be specific. The more honest you are, the better we can help"
              value={form.sellingChallenge}
              onChange={(e) => set('sellingChallenge', e.target.value)}
            />
            {errors.sellingChallenge && <FieldError message={errors.sellingChallenge} />}
          </div>

          {/* Desired outcome */}
          <div className="apply-field">
            <label htmlFor="apply-outcome">What do you hope to achieve from the Sprint?</label>
            <textarea
              id="apply-outcome"
              rows={3}
              maxLength={1000}
              required
              placeholder="What would success look like for you after the Sprint?"
              value={form.desiredOutcome}
              onChange={(e) => set('desiredOutcome', e.target.value)}
            />
            {errors.desiredOutcome && <FieldError message={errors.desiredOutcome} />}
          </div>

          {/* Acknowledgement */}
          <label className="apply-consent">
            <input
              type="checkbox"
              checked={form.paidEngagementAcknowledged}
              onChange={(e) => set('paidEngagementAcknowledged', e.target.checked)}
            />
            <span>
              I understand that the Offer Development Sprint is a paid engagement. If accepted, I will be required to pay 70% upfront before work begins.
            </span>
          </label>
          {errors.paidEngagementAcknowledged && <FieldError message={errors.paidEngagementAcknowledged} />}

          {serverError && (
            <p className="apply-server-error" role="alert">
              {serverError}
            </p>
          )}

          <button className="button button-dark apply-submit" type="submit" disabled={submitting}>
            {submitting ? 'Submitting your application…' : 'Submit application'}{' '}
            {!submitting && <ArrowRight size={16} aria-hidden="true" />}
          </button>

          <p className="apply-privacy-note">
            <LockKeyhole size={13} aria-hidden="true" /> Your answers are private and will only be seen by Olajide.
          </p>
        </form>
      </div>
    </main>
  )
}
