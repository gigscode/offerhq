import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/**
 * Returns how many founding-client spots remain for NGN and USD.
 * Uses the service-role key server-side — nothing sensitive is exposed to the browser.
 * This is a read-only endpoint with no PII in the response.
 */
export const dynamic = 'force-dynamic'

function getSupabaseService() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  })
}

export async function GET() {
  const supabase = getSupabaseService()
  if (!supabase) {
    // If DB is not configured, return a safe default (no founding pricing shown)
    return NextResponse.json({ ngnRemaining: 0, usdRemaining: 0, ngnMax: 3, usdMax: 3 })
  }

  // Get configured maximums
  const { data: settings } = await supabase
    .from('admin_settings')
    .select('key, value')
    .in('key', ['founding_ngn_max', 'founding_usd_max'])

  const settingsMap: Record<string, number> = {}
  for (const row of settings ?? []) settingsMap[row.key] = Number(row.value)

  const ngnMax = settingsMap['founding_ngn_max'] ?? 3
  const usdMax = settingsMap['founding_usd_max'] ?? 3

  // Count existing clients per currency (accepted/converted clients use founding slots)
  const { count: ngnCount } = await supabase
    .from('offer_clients')
    .select('id', { count: 'exact', head: true })
    .eq('currency', 'NGN')

  const { count: usdCount } = await supabase
    .from('offer_clients')
    .select('id', { count: 'exact', head: true })
    .eq('currency', 'USD')

  const ngnRemaining = Math.max(0, ngnMax - (ngnCount ?? 0))
  const usdRemaining = Math.max(0, usdMax - (usdCount ?? 0))

  return NextResponse.json(
    { ngnRemaining, usdRemaining, ngnMax, usdMax },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
