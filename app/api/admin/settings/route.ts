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

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  const supabase = getSupabaseService()
  if (!supabase) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 })

  const { data, error } = await supabase.from('admin_settings').select('key, value')
  if (error) return NextResponse.json({ error: 'Could not load settings.' }, { status: 503 })

  const settings: Record<string, string> = {}
  for (const row of data ?? []) settings[row.key] = row.value
  return NextResponse.json({ settings })
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const allowed = ['founding_ngn_max', 'founding_usd_max']
  const b = body as Record<string, unknown>

  const supabase = getSupabaseService()
  if (!supabase) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 })

  for (const key of allowed) {
    if (!(key in b)) continue
    const val = Number(b[key])
    if (!Number.isInteger(val) || val < 0 || val > 100) {
      return NextResponse.json({ error: `${key} must be an integer between 0 and 100.` }, { status: 400 })
    }
    await supabase
      .from('admin_settings')
      .upsert({ key, value: String(val) }, { onConflict: 'key' })
  }

  return NextResponse.json({ ok: true })
}
