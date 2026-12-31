import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { adminSessionCookie, isAdminAuthConfigured, isValidAdminSession } from '@/lib/admin-auth'
import AdminDashboard, { type WorkbookDownload } from './response-dashboard'
import type { OfferApplication, OfferClient } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin dashboard | OfferHQ',
  robots: { index: false, follow: false },
}

const pageSize = 1000

let _supabase: SupabaseClient | null = null
function getSupabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  if (!_supabase) {
    _supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    })
  }
  return _supabase
}

function validDate(value: string | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)))
}

function nextDay(value: string) {
  const date = new Date(`${value}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString()
}

async function loadWorkbookDownloads(
  supabase: SupabaseClient,
  filters: { updates?: string; from?: string; to?: string },
) {
  const downloads: WorkbookDownload[] = []
  for (let offset = 0; ; offset += pageSize) {
    let q = supabase
      .from('workbook_downloads')
      .select('id, created_at, first_name, email, email_updates_consent')
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (filters.updates === 'opted_in') q = q.eq('email_updates_consent', true)
    if (filters.updates === 'not_opted_in') q = q.eq('email_updates_consent', false)
    if (filters.from) q = q.gte('created_at', `${filters.from}T00:00:00.000Z`)
    if (filters.to) q = q.lt('created_at', nextDay(filters.to))

    const { data, error } = await q
    if (error) return { downloads: [], error: 'Could not load workbook downloads.' }

    const page = (data ?? []) as WorkbookDownload[]
    downloads.push(...page)
    if (page.length < pageSize) break
  }
  return { downloads, error: '' }
}

async function loadApplications(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('offer_applications')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Admin: could not load applications:', error.message)
    return { applications: [] as OfferApplication[], appError: 'Could not load applications.' }
  }
  return { applications: (data ?? []) as OfferApplication[], appError: '' }
}

async function loadClients(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('offer_clients')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Admin: could not load clients:', error.message)
    return { clients: [] as OfferClient[], clientError: 'Could not load clients.' }
  }
  return { clients: (data ?? []) as OfferClient[], clientError: '' }
}

async function loadRevenue(supabase: SupabaseClient) {
  const { data } = await supabase
    .from('offer_payments')
    .select('amount, currency, payment_status')
    .eq('payment_status', 'confirmed')

  const revenue = { NGN: 0, USD: 0 }
  for (const row of data ?? []) {
    if (row.currency === 'NGN') revenue.NGN += Number(row.amount)
    if (row.currency === 'USD') revenue.USD += Number(row.amount)
  }
  return revenue
}

type SearchParams = Promise<{
  updates?: string
  from?: string
  to?: string
  tab?: string
}>

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const token = (await cookies()).get(adminSessionCookie)?.value
  if (!isAdminAuthConfigured() || !isValidAdminSession(token)) redirect('/admin/login')

  const params = await searchParams
  const updates = ['opted_in', 'not_opted_in'].includes(params.updates ?? '') ? params.updates : undefined
  const from = validDate(params.from) ? params.from : undefined
  const to = validDate(params.to) ? params.to : undefined
  const activeTab = params.tab ?? 'workbook'

  const supabase = getSupabase()

  if (!supabase) {
    return (
      <AdminDashboard
        downloads={[]}
        error="Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to load the dashboard."
        filters={{ updates: updates as 'opted_in' | 'not_opted_in' | undefined, from, to }}
        weekCounts={Array(7).fill(0)}
        applications={[]}
        clients={[]}
        revenue={{ NGN: 0, USD: 0 }}
        appError=""
        clientError=""
        activeTab={activeTab}
      />
    )
  }

  const [
    { downloads, error },
    { applications, appError },
    { clients, clientError },
    revenue,
  ] = await Promise.all([
    loadWorkbookDownloads(supabase, { updates, from, to }),
    loadApplications(supabase),
    loadClients(supabase),
    loadRevenue(supabase),
  ])

  // Build weekly counts for workbook downloads
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setUTCHours(0, 0, 0, 0)
  weekStart.setUTCDate(weekStart.getUTCDate() - 6 * 7 - ((weekStart.getUTCDay() + 6) % 7))
  const weekCounts = Array.from({ length: 7 }, () => 0)
  for (const dl of downloads) {
    const d = new Date(dl.created_at)
    const week = Math.floor((d.getTime() - weekStart.getTime()) / (7 * 24 * 60 * 60 * 1000))
    if (week >= 0 && week < 7) weekCounts[week] += 1
  }

  return (
    <AdminDashboard
      downloads={downloads}
      error={error}
      filters={{ updates: updates as 'opted_in' | 'not_opted_in' | undefined, from, to }}
      weekCounts={weekCounts}
      applications={applications}
      clients={clients}
      revenue={revenue}
      appError={appError}
      clientError={clientError}
      activeTab={activeTab}
    />
  )
}
