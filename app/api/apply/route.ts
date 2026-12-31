import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { validateApplicationInput, isRecord } from '@/lib/validation'

const maxBodyLength = 8_000

function getSupabaseAnon() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  })
}

export async function POST(request: Request) {
  // Same-origin check
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: 'This request could not be accepted.' }, { status: 403 })
  }

  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({ error: 'Send your application as a form submission.' }, { status: 415 })
  }

  // Size guard
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxBodyLength) {
    return NextResponse.json({ error: 'Your submission is too long. Please shorten your answers.' }, { status: 413 })
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return NextResponse.json({ error: 'We could not read your submission. Please try again.' }, { status: 400 })
  }

  if (Buffer.byteLength(rawBody, 'utf8') > maxBodyLength) {
    return NextResponse.json({ error: 'Your submission is too long. Please shorten your answers.' }, { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'We could not read your submission. Please try again.' }, { status: 400 })
  }

  const validation = validateApplicationInput(body)
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error, field: validation.field }, { status: 400 })
  }

  const { data } = validation

  const supabase = getSupabaseAnon()
  if (!supabase) {
    console.error('Offer application could not be saved: Supabase is not configured.')
    return NextResponse.json(
      { error: 'Applications are not available right now. Please try again later.' },
      { status: 503 },
    )
  }

  // Duplicate check — same email can apply only once (pending or reviewing)
  const { data: existing, error: lookupError } = await supabase
    .from('offer_applications')
    .select('id, application_status')
    .eq('email', data.email)
    .in('application_status', ['new', 'reviewing', 'qualified', 'contacted'])
    .maybeSingle()

  if (lookupError && lookupError.code !== 'PGRST116') {
    console.error('Offer application duplicate check failed:', lookupError.message)
    return NextResponse.json(
      { error: 'We could not process your application right now. Please try again.' },
      { status: 503 },
    )
  }

  if (existing) {
    // Return success so the user sees the thank-you screen, but we do not create a duplicate
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200 })
  }

  const { error: insertError } = await supabase.from('offer_applications').insert({
    full_name:                  data.fullName,
    email:                      data.email,
    country:                    data.country,
    currency:                   data.currency,
    profession:                 data.profession,
    current_service:            data.currentService,
    previous_paid_experience:   data.previousPaidExperience,
    target_customer:            data.targetCustomer,
    selling_challenge:          data.sellingChallenge,
    desired_outcome:            data.desiredOutcome,
    paid_engagement_acknowledged: data.paidEngagementAcknowledged,
    application_status:         'new',
  })

  if (insertError) {
    console.error('Offer application insert failed:', {
      code: insertError.code,
      message: insertError.message,
    })
    return NextResponse.json(
      { error: 'We could not save your application right now. Please try again.' },
      { status: 503 },
    )
  }

  return NextResponse.json({ ok: true, duplicate: false }, { status: 201 })
}
