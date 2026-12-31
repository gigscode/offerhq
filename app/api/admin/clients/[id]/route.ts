import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { adminSessionCookie, isValidAdminSession } from '@/lib/admin-auth'
import { DELIVERY_STATUSES } from '@/lib/types'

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

/** PATCH /api/admin/clients/[id] — update delivery status or dates */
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

  const b = body as Record<string, unknown>
  const update: Record<string, unknown> = {}

  if ('delivery_status' in b) {
    if (!DELIVERY_STATUSES.includes(b.delivery_status as never)) {
      return NextResponse.json({ error: 'Invalid delivery status.' }, { status: 400 })
    }
    update.delivery_status = b.delivery_status
  }

  if ('project_start_date' in b) update.project_start_date = b.project_start_date ?? null
  if ('expected_completion_date' in b) update.expected_completion_date = b.expected_completion_date ?? null

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 })
  }

  const supabase = getSupabaseService()
  if (!supabase) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 })
  }

  const { data, error } = await supabase
    .from('offer_clients')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Client update failed:', error.message)
    return NextResponse.json({ error: 'Could not update client record.' }, { status: 503 })
  }

  return NextResponse.json({ client: data })
}
