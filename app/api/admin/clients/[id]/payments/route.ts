import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { adminSessionCookie, isValidAdminSession } from '@/lib/admin-auth'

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

/** POST /api/admin/clients/[id]/payments — record a manual payment */
export async function POST(request: Request, { params }: { params: Params }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  const { id: clientId } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const b = body as Record<string, unknown>

  if (!['upfront', 'balance'].includes(b.payment_stage as string)) {
    return NextResponse.json({ error: 'payment_stage must be upfront or balance.' }, { status: 400 })
  }

  const amount = Number(b.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: 'Amount must be a positive number.' }, { status: 400 })
  }

  if (!['NGN', 'USD'].includes(b.currency as string)) {
    return NextResponse.json({ error: 'Currency must be NGN or USD.' }, { status: 400 })
  }

  const supabase = getSupabaseService()
  if (!supabase) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 })
  }

  // Confirm client exists
  const { data: client, error: clientErr } = await supabase
    .from('offer_clients')
    .select('id, currency')
    .eq('id', clientId)
    .single()

  if (clientErr || !client) {
    return NextResponse.json({ error: 'Client not found.' }, { status: 404 })
  }

  const { data: payment, error: payError } = await supabase
    .from('offer_payments')
    .insert({
      client_id:        clientId,
      amount,
      currency:         b.currency,
      payment_stage:    b.payment_stage,
      payment_method:   typeof b.payment_method === 'string' ? b.payment_method : null,
      payment_reference: typeof b.payment_reference === 'string' ? b.payment_reference : null,
      payment_status:   'confirmed',
      paid_at:          new Date().toISOString(),
    })
    .select()
    .single()

  if (payError) {
    console.error('Payment record insert failed:', payError.message)
    return NextResponse.json({ error: 'Could not record payment.' }, { status: 503 })
  }

  // Update the client's paid flags
  const updateFields: Record<string, unknown> = {}
  if (b.payment_stage === 'upfront') updateFields.upfront_paid = true
  if (b.payment_stage === 'balance') updateFields.balance_paid = true

  await supabase.from('offer_clients').update(updateFields).eq('id', clientId)

  return NextResponse.json({ payment }, { status: 201 })
}
