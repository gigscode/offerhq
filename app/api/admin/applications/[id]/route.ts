import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { adminSessionCookie, isValidAdminSession } from '@/lib/admin-auth'
import { APPLICATION_STATUSES } from '@/lib/types'
import { PRICING } from '@/lib/pricing'
import type { Currency } from '@/lib/pricing'

function getSupabaseService() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  })
}

async function requireAdmin(): Promise<boolean> {
  const jar = await cookies()
  const token = jar.get(adminSessionCookie)?.value
  return isValidAdminSession(token)
}

type Params = Promise<{ id: string }>

/** PATCH /api/admin/applications/[id] — update status or notes */
export async function PATCH(request: Request, { params }: { params: Params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const update: Record<string, unknown> = {}

  if ('application_status' in body) {
    if (!APPLICATION_STATUSES.includes((body as Record<string, unknown>).application_status as never)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 })
    }
    update.application_status = (body as Record<string, unknown>).application_status
  }

  if ('admin_notes' in body) {
    const notes = (body as Record<string, unknown>).admin_notes
    if (typeof notes !== 'string' && notes !== null) {
      return NextResponse.json({ error: 'Admin notes must be text.' }, { status: 400 })
    }
    update.admin_notes = notes
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 })
  }

  const supabase = getSupabaseService()
  if (!supabase) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 })
  }

  const { data, error } = await supabase
    .from('offer_applications')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Admin application update failed:', error.message)
    return NextResponse.json({ error: 'Could not update application.' }, { status: 503 })
  }

  return NextResponse.json({ application: data })
}

/** POST /api/admin/applications/[id]/convert — create client record */
export async function POST(request: Request, { params }: { params: Params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  const { id } = await params

  const supabase = getSupabaseService()
  if (!supabase) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 })
  }

  // Fetch the application
  const { data: app, error: fetchError } = await supabase
    .from('offer_applications')
    .select('*')
    .eq('id', id)
    .single()

  if (fetchError || !app) {
    return NextResponse.json({ error: 'Application not found.' }, { status: 404 })
  }

  if (app.application_status !== 'accepted') {
    return NextResponse.json({ error: 'Only accepted applications can be converted.' }, { status: 400 })
  }

  // Check if already converted
  const { data: existing } = await supabase
    .from('offer_clients')
    .select('id')
    .eq('application_id', id)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({ error: 'This application has already been converted to a client.' }, { status: 409 })
  }

  // Check founding-client availability
  const currency = app.currency as Currency
  const pricing = PRICING[currency]

  // Count confirmed clients for this currency
  const { count: clientCount } = await supabase
    .from('offer_clients')
    .select('id', { count: 'exact', head: true })
    .eq('currency', currency)

  const isFoundingClient = (clientCount ?? 0) < pricing.maxFoundingClients
  const agreedPrice   = isFoundingClient ? pricing.foundingPrice   : pricing.standardPrice
  const upfrontAmount = isFoundingClient ? pricing.foundingUpfront : pricing.upfrontAmount
  const balanceAmount = isFoundingClient ? pricing.foundingBalance : pricing.balanceAmount

  // Insert client record
  const { data: client, error: insertError } = await supabase
    .from('offer_clients')
    .insert({
      application_id:   id,
      full_name:        app.full_name,
      email:            app.email,
      country:          app.country,
      currency,
      agreed_price:     agreedPrice,
      upfront_amount:   upfrontAmount,
      balance_amount:   balanceAmount,
      upfront_paid:     false,
      balance_paid:     false,
      delivery_status:  'awaiting_payment',
    })
    .select()
    .single()

  if (insertError) {
    console.error('Client conversion failed:', insertError.message)
    return NextResponse.json({ error: 'Could not create client record.' }, { status: 503 })
  }

  // Mark application as converted
  await supabase
    .from('offer_applications')
    .update({ application_status: 'converted' })
    .eq('id', id)

  return NextResponse.json({ client, isFoundingClient }, { status: 201 })
}
