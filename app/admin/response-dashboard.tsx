'use client'

import { useState } from 'react'
import {
  ArrowUpRight, Check, ChevronDown, Download, LogOut, Users,
} from 'lucide-react'
import type { OfferApplication, OfferClient } from '@/lib/types'
import { APPLICATION_STATUSES, DELIVERY_STATUSES } from '@/lib/types'
import { formatPrice } from '@/lib/pricing'
import type { Currency } from '@/lib/pricing'

export type WorkbookDownload = {
  id: string
  created_at: string
  first_name: string
  email: string
  email_updates_consent: boolean
}

type Filters = {
  updates?: 'opted_in' | 'not_opted_in'
  from?: string
  to?: string
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en', options).format(new Date(value))
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`admin-status-badge admin-status-${status.replace('_', '-')}`}>{status.replace(/_/g, ' ')}</span>
}

function WeeklyTrend({ weekCounts }: { weekCounts: number[] }) {
  const max = Math.max(1, ...weekCounts)
  const points = weekCounts.map((count, i) => `${22 + i * 43},${91 - (count / max) * 68}`).join(' ')
  const weeklyTotal = weekCounts.reduce((s, c) => s + c, 0)
  return (
    <div className="admin-trend">
      <div className="admin-trend-summary">
        <strong>{weeklyTotal}</strong>
        <span>in the last 7 weeks</span>
      </div>
      <svg viewBox="0 0 280 112" role="img" aria-label={`Weekly downloads: ${weekCounts.join(', ')}`}>
        <line x1="20" y1="92" x2="263" y2="92" />
        <line x1="20" y1="57" x2="263" y2="57" />
        <line x1="20" y1="22" x2="263" y2="22" />
        <polyline points={points} />
        {weekCounts.map((count, i) => (
          <circle key={i} cx={22 + i * 43} cy={91 - (count / max) * 68} r="3.5">
            <title>{count} downloads</title>
          </circle>
        ))}
      </svg>
      <div className="admin-trend-labels">
        <span>7 weeks ago</span>
        <span>This week</span>
      </div>
    </div>
  )
}

type ApplicationRowProps = {
  app: OfferApplication
  onUpdate: (updated: OfferApplication) => void
  onConvert: (clientId: string) => void
}

function ApplicationRow({ app, onUpdate, onConvert }: ApplicationRowProps) {
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState(app.application_status)
  const [notes, setNotes] = useState(app.admin_notes ?? '')
  const [saving, setSaving] = useState(false)
  const [converting, setConverting] = useState(false)
  const [msg, setMsg] = useState('')

  async function saveChanges() {
    setSaving(true)
    setMsg('')
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ application_status: status, admin_notes: notes }),
      })
      const result: unknown = await res.json()
      if (!res.ok) throw new Error((result as Record<string, unknown>).error as string ?? 'Could not save.')
      setMsg('Saved.')
      onUpdate((result as Record<string, unknown>).application as OfferApplication)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Could not save changes.')
    } finally {
      setSaving(false)
    }
  }

  async function convertToClient() {
    if (!confirm('Convert this application to a client record?')) return
    setConverting(true)
    setMsg('')
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const result: unknown = await res.json()
      if (!res.ok) throw new Error((result as Record<string, unknown>).error as string ?? 'Could not convert.')
      const isFoundingClient = (result as Record<string, unknown>).isFoundingClient as boolean
      setMsg(isFoundingClient ? 'Converted as founding client.' : 'Converted as standard client.')
      setStatus('converted')
      onConvert(((result as Record<string, unknown>).client as Record<string, unknown>).id as string)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Conversion failed.')
    } finally {
      setConverting(false)
    }
  }

  return (
    <>
      <tr
        className={`admin-app-row ${expanded ? 'is-expanded' : ''}`}
        onClick={() => setExpanded(!expanded)}
        style={{ cursor: 'pointer' }}
      >
        <td>{formatDate(app.created_at)}</td>
        <td>{app.full_name}</td>
        <td>{app.email}</td>
        <td>{app.country}</td>
        <td>{app.currency}</td>
        <td><StatusBadge status={app.application_status} /></td>
        <td style={{ textAlign: 'center' }}>
          <ChevronDown size={15} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
        </td>
      </tr>
      {expanded && (
        <tr className="admin-app-detail-row">
          <td colSpan={7}>
            <div className="admin-app-detail">
              <div className="admin-app-detail-grid">
                <div>
                  <span className="admin-eyebrow">PROFESSION</span>
                  <p>{app.profession}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">CURRENT SERVICE</span>
                  <p>{app.current_service}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">PAID EXPERIENCE</span>
                  <p>{app.previous_paid_experience}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">TARGET CUSTOMER</span>
                  <p>{app.target_customer}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">SELLING CHALLENGE</span>
                  <p>{app.selling_challenge}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">DESIRED OUTCOME</span>
                  <p>{app.desired_outcome}</p>
                </div>
              </div>
              <div className="admin-app-actions">
                <label>
                  Status
                  <div className="admin-select-wrap">
                    <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} />
                  </div>
                </label>
                <label style={{ flex: 1 }}>
                  Admin notes
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={2000}
                    placeholder="Private notes visible only to you"
                  />
                </label>
                <div className="admin-app-action-buttons">
                  <button
                    type="button"
                    className="admin-action-btn"
                    onClick={(e) => { e.stopPropagation(); saveChanges() }}
                    disabled={saving}
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  {status === 'accepted' && (
                    <button
                      type="button"
                      className="admin-action-btn admin-action-btn-primary"
                      onClick={(e) => { e.stopPropagation(); convertToClient() }}
                      disabled={converting}
                    >
                      {converting ? 'Converting…' : 'Convert to client'}
                    </button>
                  )}
                </div>
                {msg && <span className="admin-action-msg">{msg}</span>}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

type ClientRowProps = {
  client: OfferClient
  onUpdate: (updated: OfferClient) => void
}

function ClientRow({ client, onUpdate }: ClientRowProps) {
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState(client.delivery_status)
  const [startDate, setStartDate] = useState(client.project_start_date ?? '')
  const [endDate, setEndDate] = useState(client.expected_completion_date ?? '')
  const [saving, setSaving] = useState(false)
  const [payStage, setPayStage] = useState<'upfront' | 'balance'>('upfront')
  const [payMethod, setPayMethod] = useState('')
  const [payRef, setPayRef] = useState('')
  const [recordingPay, setRecordingPay] = useState(false)
  const [msg, setMsg] = useState('')

  async function saveStatus() {
    setSaving(true)
    setMsg('')
    try {
      const res = await fetch(`/api/admin/clients/${client.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          delivery_status: status,
          project_start_date: startDate || null,
          expected_completion_date: endDate || null,
        }),
      })
      const result: unknown = await res.json()
      if (!res.ok) throw new Error((result as Record<string, unknown>).error as string ?? 'Save failed.')
      setMsg('Saved.')
      onUpdate((result as Record<string, unknown>).client as OfferClient)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  async function recordPayment() {
    setRecordingPay(true)
    setMsg('')
    const amount = payStage === 'upfront' ? client.upfront_amount : client.balance_amount
    try {
      const res = await fetch(`/api/admin/clients/${client.id}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          currency: client.currency,
          payment_stage: payStage,
          payment_method: payMethod || null,
          payment_reference: payRef || null,
        }),
      })
      const result: unknown = await res.json()
      if (!res.ok) throw new Error((result as Record<string, unknown>).error as string ?? 'Could not record payment.')
      setMsg('Payment recorded.')
      setPayRef('')
      setPayMethod('')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Payment recording failed.')
    } finally {
      setRecordingPay(false)
    }
  }

  return (
    <>
      <tr className={`admin-app-row ${expanded ? 'is-expanded' : ''}`} onClick={() => setExpanded(!expanded)} style={{ cursor: 'pointer' }}>
        <td>{formatDate(client.created_at)}</td>
        <td>{client.full_name}</td>
        <td>{client.email}</td>
        <td>{client.currency}</td>
        <td>{formatPrice(client.agreed_price, client.currency as Currency)}</td>
        <td>
          <span style={{ color: client.upfront_paid ? '#305b7e' : '#c44c48', fontSize: 12, fontWeight: 700 }}>
            {client.upfront_paid ? 'Paid' : 'Pending'}
          </span>
          {' / '}
          <span style={{ color: client.balance_paid ? '#305b7e' : '#c44c48', fontSize: 12, fontWeight: 700 }}>
            {client.balance_paid ? 'Paid' : 'Pending'}
          </span>
        </td>
        <td><StatusBadge status={client.delivery_status} /></td>
        <td style={{ textAlign: 'center' }}>
          <ChevronDown size={15} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
        </td>
      </tr>
      {expanded && (
        <tr className="admin-app-detail-row">
          <td colSpan={8}>
            <div className="admin-app-detail">
              <div className="admin-app-detail-grid">
                <div>
                  <span className="admin-eyebrow">UPFRONT</span>
                  <p>{formatPrice(client.upfront_amount, client.currency as Currency)} — {client.upfront_paid ? 'paid' : 'outstanding'}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">BALANCE</span>
                  <p>{formatPrice(client.balance_amount, client.currency as Currency)} — {client.balance_paid ? 'paid' : 'outstanding'}</p>
                </div>
                <div>
                  <span className="admin-eyebrow">COUNTRY</span>
                  <p>{client.country}</p>
                </div>
              </div>
              <div className="admin-app-actions">
                <label>
                  Delivery status
                  <div className="admin-select-wrap">
                    <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                      {DELIVERY_STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} />
                  </div>
                </label>
                <label>
                  Project start date
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </label>
                <label>
                  Expected completion
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </label>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={(e) => { e.stopPropagation(); saveStatus() }}
                  disabled={saving}
                >
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
              <div className="admin-payment-record">
                <span className="admin-eyebrow">RECORD A PAYMENT</span>
                <div className="admin-pay-form">
                  <label>
                    Stage
                    <div className="admin-select-wrap">
                      <select value={payStage} onChange={(e) => setPayStage(e.target.value as 'upfront' | 'balance')}>
                        <option value="upfront">Upfront ({formatPrice(client.upfront_amount, client.currency as Currency)})</option>
                        <option value="balance">Balance ({formatPrice(client.balance_amount, client.currency as Currency)})</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </label>
                  <label>
                    Method
                    <input type="text" value={payMethod} onChange={(e) => setPayMethod(e.target.value)} placeholder="e.g. Bank transfer" maxLength={100} />
                  </label>
                  <label>
                    Reference
                    <input type="text" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Transaction ID or reference" maxLength={200} />
                  </label>
                  <button
                    type="button"
                    className="admin-action-btn admin-action-btn-primary"
                    onClick={(e) => { e.stopPropagation(); recordPayment() }}
                    disabled={recordingPay}
                  >
                    {recordingPay ? 'Recording…' : 'Confirm payment received'}
                  </button>
                </div>
              </div>
              {msg && <span className="admin-action-msg">{msg}</span>}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function AdminDashboard({
  downloads,
  error,
  filters,
  weekCounts,
  applications,
  clients,
  revenue,
  appError,
  clientError,
  activeTab,
}: {
  downloads: WorkbookDownload[]
  error: string
  filters: Filters
  weekCounts: number[]
  applications: OfferApplication[]
  clients: OfferClient[]
  revenue: { NGN: number; USD: number }
  appError: string
  clientError: string
  activeTab: string
}) {
  const [logoutError, setLogoutError] = useState('')
  const [appList, setAppList] = useState(applications)
  const [clientList, setClientList] = useState(clients)

  const updatesCount = downloads.filter((d) => d.email_updates_consent).length
  const newestDate = downloads[0]?.created_at
  const weeklyTotal = weekCounts.reduce((s, c) => s + c, 0)

  // Stats
  const totalApps = appList.length
  const newApps = appList.filter((a) => a.application_status === 'new').length
  const qualifiedApps = appList.filter((a) => a.application_status === 'qualified').length
  const acceptedApps = appList.filter((a) => a.application_status === 'accepted').length
  const convertedApps = appList.filter((a) => a.application_status === 'converted').length

  const outstanding = {
    NGN: clientList.filter((c) => c.currency === 'NGN' && (!c.upfront_paid || !c.balance_paid))
      .reduce((s, c) => s + (!c.upfront_paid ? c.upfront_amount : 0) + (!c.balance_paid ? c.balance_amount : 0), 0),
    USD: clientList.filter((c) => c.currency === 'USD' && (!c.upfront_paid || !c.balance_paid))
      .reduce((s, c) => s + (!c.upfront_paid ? c.upfront_amount : 0) + (!c.balance_paid ? c.balance_amount : 0), 0),
  }

  async function logout() {
    setLogoutError('')
    try {
      const res = await fetch('/api/admin/session', { method: 'DELETE' })
      if (!res.ok) throw new Error('Could not sign you out.')
      window.location.assign('/admin/login')
    } catch (err) {
      setLogoutError(err instanceof Error ? err.message : 'Could not sign you out.')
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <a className="admin-wordmark" href="/admin">
          <span>OFFERHQ</span> / ADMIN
        </a>
        <nav className="admin-tab-nav" aria-label="Admin sections">
          <a href="/admin?tab=workbook" className={activeTab === 'workbook' ? 'is-active' : ''}>Workbook</a>
          <a href="/admin?tab=applications" className={activeTab === 'applications' ? 'is-active' : ''}>Applications</a>
          <a href="/admin?tab=clients" className={activeTab === 'clients' ? 'is-active' : ''}>Clients</a>
          <a href="/admin?tab=settings" className={activeTab === 'settings' ? 'is-active' : ''}>Settings</a>
        </nav>
        <div className="admin-account">
          <span>
            <i /> PRIVATE DASHBOARD
          </span>
          <button type="button" onClick={logout}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      <div className="admin-content">
        {/* ── Summary metrics ─── */}
        {activeTab !== 'settings' && (
          <section className="admin-metrics" aria-label="Summary">
            <article className="admin-metric admin-metric-primary">
              <span>WORKBOOK DOWNLOADS</span>
              <strong>{downloads.length}</strong>
              <small><Users size={14} /> All time</small>
            </article>
            <article className="admin-metric">
              <span>APPLICATIONS</span>
              <strong>{totalApps}</strong>
              <small>{newApps} new</small>
            </article>
            <article className="admin-metric">
              <span>QUALIFIED</span>
              <strong>{qualifiedApps}</strong>
              <small>{acceptedApps} accepted</small>
            </article>
            <article className="admin-metric">
              <span>CONVERTED</span>
              <strong>{convertedApps}</strong>
              <small>Clients created</small>
            </article>
            <article className="admin-metric">
              <span>REVENUE (₦)</span>
              <strong className="admin-metric-date">{formatPrice(revenue.NGN, 'NGN')}</strong>
              <small>Confirmed payments</small>
            </article>
            <article className="admin-metric">
              <span>REVENUE ($)</span>
              <strong className="admin-metric-date">{formatPrice(revenue.USD, 'USD')}</strong>
              <small>Confirmed payments</small>
            </article>
            <article className="admin-metric">
              <span>OUTSTANDING (₦)</span>
              <strong className="admin-metric-date">{formatPrice(outstanding.NGN, 'NGN')}</strong>
              <small>Uncollected balance</small>
            </article>
            <article className="admin-metric">
              <span>OUTSTANDING ($)</span>
              <strong className="admin-metric-date">{formatPrice(outstanding.USD, 'USD')}</strong>
              <small>Uncollected balance</small>
            </article>
          </section>
        )}

        {logoutError && <p className="admin-form-error" role="alert">{logoutError}</p>}

        {/* ── Workbook tab ─── */}
        {activeTab === 'workbook' && (
          <>
            {error ? (
              <section className="admin-error-panel" role="alert">
                <strong>Workbook data unavailable</strong>
                <p>{error}</p>
              </section>
            ) : (
              <>
                <section className="admin-intro">
                  <div>
                    <p className="admin-eyebrow">FREE WORKBOOK</p>
                    <h1>People building <em>their offer.</em></h1>
                    <p className="admin-intro-copy">Everyone who downloaded the 27-page workbook.</p>
                  </div>
                  <div className="admin-intro-aside">
                    <span>TOTAL IN VIEW</span>
                    <strong>{downloads.length}</strong>
                    <small>{updatesCount} opted in to email updates.</small>
                  </div>
                </section>

                <form className="admin-filters" action="/admin" method="get">
                  <input type="hidden" name="tab" value="workbook" />
                  <div className="admin-filter-title">
                    <span>FILTER</span>
                    <small>{downloads.length} matching {downloads.length === 1 ? 'person' : 'people'}</small>
                  </div>
                  <label>
                    From
                    <input type="date" name="from" defaultValue={filters.from} />
                  </label>
                  <label>
                    To
                    <input type="date" name="to" defaultValue={filters.to} />
                  </label>
                  <label>
                    Email updates
                    <span className="admin-select-wrap">
                      <select name="updates" defaultValue={filters.updates ?? ''}>
                        <option value="">All</option>
                        <option value="opted_in">Opted in</option>
                        <option value="not_opted_in">Workbook only</option>
                      </select>
                      <ChevronDown size={15} />
                    </span>
                  </label>
                  <button type="submit">Apply <ArrowUpRight size={15} /></button>
                  {(filters.from || filters.to || filters.updates) && (
                    <a className="admin-clear-filter" href="/admin?tab=workbook">Clear</a>
                  )}
                </form>

                <section className="admin-analysis-grid">
                  <article className="admin-panel admin-trend-panel" style={{ gridColumn: '1 / -1' }}>
                    <div className="admin-panel-heading">
                      <div>
                        <p className="admin-eyebrow">MOMENTUM</p>
                        <h2>Downloads over time</h2>
                      </div>
                      <span className="admin-trend-mark"><ArrowUpRight size={17} /></span>
                    </div>
                    <WeeklyTrend weekCounts={weekCounts} />
                  </article>
                </section>

                <div className="admin-export-row">
                  <a className="admin-export-link" href="/api/admin/export?type=applications">
                    <Download size={14} /> Export applications CSV
                  </a>
                </div>

                {downloads.length === 0 ? (
                  <section className="admin-empty-state">
                    <span><Users size={22} /></span>
                    <h2>No workbook downloads in this view.</h2>
                    <p>Try clearing a filter or check back after someone unlocks the workbook.</p>
                  </section>
                ) : (
                  <section className="admin-responses-section">
                    <div className="admin-responses-heading">
                      <div>
                        <p className="admin-eyebrow">THE LIST</p>
                        <h2>Everyone who downloaded the workbook.</h2>
                        <p>Only email people updates if they ticked the optional updates box.</p>
                      </div>
                      <span><Check size={14} /> Emails not sent to analytics</span>
                    </div>
                    <div className="admin-table-wrap">
                      <table className="admin-response-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>First name</th>
                            <th>Email</th>
                            <th>Email updates</th>
                          </tr>
                        </thead>
                        <tbody>
                          {downloads.map((item) => (
                            <tr key={item.id}>
                              <td>{formatDate(item.created_at)}</td>
                              <td>{item.first_name}</td>
                              <td><a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td>
                              <td>
                                <span className="admin-audience-tag">
                                  {item.email_updates_consent ? 'Opted in' : 'Workbook only'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
              </>
            )}
          </>
        )}

        {/* ── Applications tab ─── */}
        {activeTab === 'applications' && (
          <>
            <section className="admin-intro">
              <div>
                <p className="admin-eyebrow">OFFER DEVELOPMENT SPRINT</p>
                <h1>Applications <em>received.</em></h1>
              </div>
              <div className="admin-intro-aside">
                <span>TOTAL</span>
                <strong>{appList.length}</strong>
                <small>{newApps} new, {qualifiedApps} qualified</small>
              </div>
            </section>
            {appError ? (
              <section className="admin-error-panel" role="alert">
                <strong>Applications unavailable</strong>
                <p>{appError}</p>
              </section>
            ) : appList.length === 0 ? (
              <section className="admin-empty-state">
                <span><Users size={22} /></span>
                <h2>No applications yet.</h2>
                <p>Applications will appear here once someone submits the form at /apply.</p>
              </section>
            ) : (
              <section className="admin-responses-section">
                <div className="admin-table-wrap">
                  <table className="admin-response-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Country</th>
                        <th>Currency</th>
                        <th>Status</th>
                        <th style={{ width: 32 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {appList.map((app) => (
                        <ApplicationRow
                          key={app.id}
                          app={app}
                          onUpdate={(updated) =>
                            setAppList((prev) => prev.map((a) => a.id === updated.id ? updated : a))
                          }
                          onConvert={() =>
                            setAppList((prev) =>
                              prev.map((a) => a.id === app.id ? { ...a, application_status: 'converted' } : a)
                            )
                          }
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}

        {/* ── Clients tab ─── */}
        {activeTab === 'clients' && (
          <>
            <section className="admin-intro">
              <div>
                <p className="admin-eyebrow">CLIENTS</p>
                <h1>Active <em>engagements.</em></h1>
              </div>
              <div className="admin-intro-aside">
                <span>TOTAL</span>
                <strong>{clientList.length}</strong>
              </div>
            </section>
            {clientError ? (
              <section className="admin-error-panel" role="alert">
                <strong>Clients unavailable</strong>
                <p>{clientError}</p>
              </section>
            ) : clientList.length === 0 ? (
              <section className="admin-empty-state">
                <span><Users size={22} /></span>
                <h2>No clients yet.</h2>
                <p>Convert an accepted application to create the first client record.</p>
              </section>
            ) : (
              <section className="admin-responses-section">
                <div className="admin-table-wrap">
                  <table className="admin-response-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Currency</th>
                        <th>Agreed price</th>
                        <th>Upfront / Balance</th>
                        <th>Delivery</th>
                        <th style={{ width: 32 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {clientList.map((client) => (
                        <ClientRow
                          key={client.id}
                          client={client}
                          onUpdate={(updated) =>
                            setClientList((prev) => prev.map((c) => c.id === updated.id ? updated : c))
                          }
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}

        {/* ── Settings tab ─── */}
        {activeTab === 'settings' && <AdminSettings />}

        <footer className="admin-footer">
          <span>OFFERHQ / PRIVATE ADMIN</span>
          <span>{new Date().toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </footer>
      </div>
    </main>
  )
}

function AdminSettings() {
  const [ngnMax, setNgnMax] = useState('')
  const [usdMax, setUsdMax] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  if (!loaded) {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data: unknown) => {
        const settings = (data as Record<string, Record<string, string>>).settings ?? {}
        setNgnMax(settings.founding_ngn_max ?? '3')
        setUsdMax(settings.founding_usd_max ?? '3')
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
  }

  async function save() {
    setSaving(true)
    setMsg('')
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ founding_ngn_max: Number(ngnMax), founding_usd_max: Number(usdMax) }),
      })
      const result: unknown = await res.json()
      if (!res.ok) throw new Error((result as Record<string, unknown>).error as string ?? 'Save failed.')
      setMsg('Settings saved.')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-settings-panel">
      <section className="admin-intro">
        <div>
          <p className="admin-eyebrow">SETTINGS</p>
          <h1>Founding-client <em>allocation.</em></h1>
          <p className="admin-intro-copy">
            Control how many clients in each currency qualify for the founding-client price. The price itself is set in <code>lib/pricing.ts</code>.
          </p>
        </div>
      </section>
      {!loaded ? (
        <p style={{ color: '#9b99a0', fontSize: 15 }}>Loading settings…</p>
      ) : (
        <div className="admin-settings-form">
          <label>
            Nigeria founding-client slots (₦)
            <input
              type="number"
              min={0}
              max={100}
              value={ngnMax}
              onChange={(e) => setNgnMax(e.target.value)}
            />
          </label>
          <label>
            International founding-client slots ($)
            <input
              type="number"
              min={0}
              max={100}
              value={usdMax}
              onChange={(e) => setUsdMax(e.target.value)}
            />
          </label>
          <button type="button" className="admin-action-btn admin-action-btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
          {msg && <span className="admin-action-msg">{msg}</span>}
        </div>
      )}
    </section>
  )
}
