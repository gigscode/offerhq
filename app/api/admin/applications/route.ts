import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { adminSessionCookie, isValidAdminSession } from '@/lib/admin-auth'
import type { ApplicationStatus } from '@/lib/types'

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

export async function GET(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Not authorised.' }, { status: 401 })
  }

  const supabase = getSupabaseService()
  if (!supabase) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 })
  }

  const url = new URL(request.url)
  const status = url.searchParams.get('status') as ApplicationStatus | null
  const currency = url.searchParams.get('currency')
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')

  let query = supabase
    .from('offer_applications')
    .select('*')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('application_status', status)
  if (currency) query = query.eq('currency', currency)
  if (from) query = query.gte('created_at', `${from}T00:00:00.000Z`)
  if (to) {
    const nextDay = new Date(`${to}T00:00:00.000Z`)
    nextDay.setUTCDate(nextDay.getUTCDate() + 1)
    query = query.lt('created_at', nextDay.toISOString())
  }

  const { data, error } = await query
  if (error) {
    console.error('Admin applications fetch failed:', error.message)
    return NextResponse.json({ error: 'Could not load applications.' }, { status: 503 })
  }

  return NextResponse.json({ applications: data ?? [] })
}
