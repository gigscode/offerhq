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

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`
  return str
}

export async function GET(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  const url = new URL(request.url)
  const type = url.searchParams.get('type') ?? 'applications'

  const supabase = getSupabaseService()
  if (!supabase) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 })

  let csv = ''

  if (type === 'applications') {
    const { data, error } = await supabase
      .from('offer_applications')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: 'Could not load applications.' }, { status: 503 })

    const cols = [
      'id','full_name','email','country','currency','profession','current_service',
      'previous_paid_experience','target_customer','selling_challenge','desired_outcome',
      'paid_engagement_acknowledged','application_status','admin_notes','created_at','updated_at',
    ]
    csv = [
      cols.join(','),
      ...(data ?? []).map((row) => cols.map((c) => csvEscape(row[c])).join(',')),
    ].join('\r\n')
  } else {
    return NextResponse.json({ error: 'Unknown export type.' }, { status: 400 })
  }

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="offer-applications-${new Date().toISOString().slice(0,10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
