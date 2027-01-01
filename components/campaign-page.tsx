'use client'

import { useRef, useState } from 'react'
import { track as vaTrack } from '@vercel/analytics/react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, CircleCheck, Copy, Download, ExternalLink, LockKeyhole } from 'lucide-react'
import { PRICING, formatPrice } from '@/lib/pricing'

const workbookOutcomes = [
  'What you can do and where your experience creates value',
  'Which of your skills can work together as one offer',
  'Who needs what you can offer and what they are trying to achieve',
  'How to package and price your offer clearly',
  'How to test it with potential customers in the next 14 days',
]

const processSteps = [
  'Understand your capabilities.',
  'Connect complementary skills.',
  'Identify customers and problems.',
  'Package your offer.',
  'Test it with real people.',
]

const sprintDeliverables = [
  'Skill and experience assessment',
  'Target customer definition',
  'Offer positioning and promise',
  'Pricing and delivery structure',
  'One-page offer document',
  'Sales introduction message',
  'Practical 14-day offer validation plan',
  'One consolidated revision round',
]

const faqItems = [
  {
    q: 'Is the workbook free?',
    a: 'Yes. Enter your first name and email to unlock the download right on this page. I will only send you updates if you tick the optional box on the form.',
  },
  {
    q: 'Can I combine different skills?',
    a: 'Yes. The workbook is designed for that situation. It helps you work out which capabilities fit together and how to present them as a clear offer.',
  },
  {
    q: 'Can I create more than one offer?',
    a: 'Yes. Some people end up with one focused service. Others develop separate offers for different customers. The workbook helps you make that decision based on your own situation.',
  },
  {
    q: 'What does the Sprint include?',
    a: 'A private 1-on-1 engagement covering skill and experience assessment, target customer definition, offer positioning, pricing structure, a one-page offer document, a sales introduction message, and a 14-day validation plan. One revision round is included. Website development, advertising and other implementation work are separate services, scoped and quoted independently.',
  },
  {
    q: 'What happens after I apply?',
    a: 'We review every application and respond within a few days. Applying does not create a payment obligation.',
  },
]

function isValidEmail(email: string) {
  const v = email.trim()
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

function track(event: string, props?: Record<string, string>) {
  try { vaTrack(event, props) } catch { /* analytics blocked or not loaded */ }
}

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')
const whatsappHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi Olajide, I just downloaded the workbook and would like to know more about the Offer Development Sprint.')}`
  : ''

export default function CampaignPage() {
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [emailUpdatesConsent, setEmailUpdatesConsent] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState('')
  const [alreadyRequested, setAlreadyRequested] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const firstNameInputRef = useRef<HTMLInputElement>(null)
  const submittedEmailRef = useRef<string>('')

  const ngn = PRICING.NGN
  const usd = PRICING.USD

  function focusForm() {
    setMenuOpen(false)
    const el = document.getElementById('workbook-form')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => firstNameInputRef.current?.focus(), 200)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const trimmedName = firstName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) { setError('Please enter your first name.'); return }
    if (!isValidEmail(trimmedEmail)) { setError('Please enter a valid email address.'); return }
    if (submittedEmailRef.current && trimmedEmail.toLowerCase() === submittedEmailRef.current) {
      setError('We already have this email on file. Your download link is ready above.')
      return
    }

    track('workbook_form_submitted')
    setSaving(true)

    try {
      const response = await fetch('/api/workbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName: trimmedName, email: trimmedEmail, emailUpdatesConsent }),
      })
      const result: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        const message =
          typeof result === 'object' && result !== null && 'error' in result && typeof result.error === 'string'
            ? result.error
            : 'We could not unlock the workbook right now. Please try again.'
        throw new Error(message)
      }
      const returnedUrl =
        typeof result === 'object' && result !== null && 'downloadUrl' in result && typeof result.downloadUrl === 'string'
          ? result.downloadUrl : ''
      if (!returnedUrl) throw new Error('The download link was not returned. Please try again.')
      const wasExisting =
        typeof result === 'object' && result !== null && 'alreadyRequested' in result && result.alreadyRequested === true

      setAlreadyRequested(wasExisting)
      setDownloadUrl(returnedUrl)
      submittedEmailRef.current = trimmedEmail.toLowerCase()
      track('workbook_unlocked', { returning: wasExisting ? 'true' : 'false' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not unlock the workbook right now. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function copyDownloadLink() {
    if (!downloadUrl) return
    try {
      await navigator.clipboard.writeText(new URL(downloadUrl, window.location.origin).toString())
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2500)
    } catch { setCopiedLink(false) }
  }

  return (
    <main>
      {/* ── Nav ── */}
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="OfferHQ home">
          OI<span>.</span>
        </a>
        <button
          className={menuOpen ? 'menu-toggle is-open' : 'menu-toggle'}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="menu-icon" aria-hidden="true"><span /><span /><span /></span>
          <span className="menu-toggle-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
        </button>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <a href="#problem" onClick={() => setMenuOpen(false)}>The problem</a>
          <a href="#workbook" onClick={() => setMenuOpen(false)}>Workbook</a>
          <a href="#example" onClick={() => setMenuOpen(false)}>Example</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#sprint" onClick={() => setMenuOpen(false)}>Work with Olajide</a>
          <button className="nav-cta" type="button" onClick={focusForm}>
            Get the workbook <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* ── 1. Hero ── */}
      <section className="hero workbook-hero page-pad" id="home">
        <div className="workbook-hero-grid">
          <div className="workbook-hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> OLAJIDE IGBALAYE <span className="eyebrow-divider">/</span> FREE WORKBOOK
            </div>
            <h1>
              People already pay for what you can do. <span>Now build the offer.</span>
            </h1>
            <p className="hero-intro">
              Whether you have one skill, several complementary abilities or years of experience across different fields, the workbook helps you turn what you can do into clear offers your ideal customers understand and want to buy.
            </p>
            <div className="availability">
              <span className="availability-mark">
                <CircleCheck size={16} aria-hidden="true" />
              </span>
              <span>
                <strong>Free 27-page workbook</strong>
                <small>Practical exercises with real examples</small>
              </span>
            </div>
          </div>

          <div className="workbook-form-card" id="workbook-form">
            {downloadUrl ? (
              <div className="workbook-success" role="status" aria-live="polite">
                <div className="success-icon">
                  <Check size={20} aria-hidden="true" />
                </div>
                {alreadyRequested ? (
                  <>
                    <span className="small-label">ALREADY ON FILE</span>
                    <h2>You have been here before.</h2>
                    <p className="workbook-duplicate-note">
                      This email is already in our records. Your download link is ready below.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="small-label">INSTANT DOWNLOAD READY</span>
                    <h2>Your workbook is ready.</h2>
                    <p>Download your copy below.</p>
                  </>
                )}
                <div className="workbook-download-actions">
                  <a
                    className="button button-dark"
                    href={downloadUrl}
                    download="From-Trapped-Skill-to-Paid-Program-Workbook.pdf"
                    onClick={() => track('workbook_downloaded')}
                  >
                    <Download size={17} aria-hidden="true" /> Download the workbook (PDF)
                  </a>
                  <div className="workbook-secondary-links">
                    <a className="text-link" href={downloadUrl} target="_blank" rel="noreferrer">
                      Open in new tab <ExternalLink size={14} aria-hidden="true" />
                    </a>
                    <button className="copy-link-button" type="button" onClick={copyDownloadLink}>
                      <Copy size={14} aria-hidden="true" /> {copiedLink ? 'Link copied' : 'Copy link for laptop'}
                    </button>
                  </div>
                </div>
                <div className="workbook-quickstart">
                  <span className="small-label">START ON YOUR PHONE (5-MINUTE VERSION)</span>
                  <h3>You cannot always type into a PDF on a phone. You can still start now.</h3>
                  <div className="quickstart-formula">
                    <span>THE 1-SENTENCE OFFER FORMULA</span>
                    <p>I help [specific person] get [clear result] in [set time] for [clear price].</p>
                  </div>
                  <p className="quickstart-reminder">
                    Write a rough version in your notes and read it to someone who does not do your kind of work. If they understand what you sell, you are ready for the full workbook.
                  </p>
                </div>
                <div className="workbook-audit-card">
                  <span className="small-label">WANT DIRECT HELP?</span>
                  <h3>Build your offer with Olajide.</h3>
                  <p>
                    If you feel stuck on how to describe what you do, price your work, or package your capabilities into something clear, there is a private 7 to 14-day engagement where we do this together.
                  </p>
                  <div className="audit-actions">
                    <a
                      className="button button-dark"
                      href="#sprint"
                      onClick={() => track('sprint_cta_clicked', { source: 'download_card' })}
                    >
                      See the Offer Development Sprint <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    {whatsappHref ? (
                      <a
                        className="text-link audit-linkedin-link"
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => track('whatsapp_opened')}
                      >
                        Quick question? Message on WhatsApp <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ) : (
                      <a
                        className="text-link audit-linkedin-link"
                        href="https://www.linkedin.com/in/olajide-igbalaye/"
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => track('linkedin_opened')}
                      >
                        Message Olajide on LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="workbook-card-header">
                  <span className="small-label">FREE 27-PAGE WORKBOOK</span>
                  <h2>Get the workbook</h2>
                  <p className="workbook-card-desc">Practical exercises to help you understand your capabilities and develop an offer you can confidently present.</p>
                </div>
                <label className="workbook-field" htmlFor="workbook-first-name">
                  <span>First name</span>
                  <input
                    ref={firstNameInputRef}
                    id="workbook-first-name"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    maxLength={100}
                    required
                    placeholder="Your first name"
                    value={firstName}
                    onChange={(e) => { setFirstName(e.target.value); if (error) setError('') }}
                  />
                </label>
                <label className="workbook-field" htmlFor="workbook-email">
                  <span>Your email</span>
                  <input
                    id="workbook-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (error) setError('') }}
                  />
                </label>
                <label className="workbook-consent">
                  <input
                    type="checkbox"
                    checked={emailUpdatesConsent}
                    onChange={(e) => setEmailUpdatesConsent(e.target.checked)}
                  />
                  <span>Optional: send me occasional updates from Olajide.</span>
                </label>
                {error && <p className="workbook-error" role="alert">{error}</p>}
                <button className="button button-dark workbook-submit" type="submit" disabled={saving}>
                  {saving ? 'Preparing workbook...' : 'Get the workbook'} <ArrowRight size={17} aria-hidden="true" />
                </button>
                <p className="workbook-under-button">Free. Print it, or fill it on a laptop.</p>
                <p className="workbook-privacy-footnote">
                  <LockKeyhole size={14} aria-hidden="true" /> Your details stay private. Instant download on the next screen.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── 2. Problem ── */}
      <section className="problem section-pad" id="problem" aria-labelledby="problem-title">
        <div className="section-kicker">
          THE PROBLEM <span>01 / 05</span>
        </div>
        <div className="problem-grid">
          <h2 id="problem-title">
            Being good at what you do <em>is not always enough.</em>
          </h2>
          <div className="problem-copy">
            <p>
              You may know how to do the work but struggle to explain its value, identify the right customer, or decide how your capabilities fit together into something clear and sellable.
            </p>
            <p className="problem-highlight">OfferHQ helps you work through that.</p>
            <p>
              Whether you have one skill, several complementary abilities or years of experience across different fields, the task is the same: understand what you have, find the right customer, and package it into an offer they can recognise and buy.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. Workbook ── */}
      <section className="inside section-pad" id="workbook" aria-labelledby="inside-title">
        <div className="section-kicker">
          WHAT YOU WILL WORK OUT <span>02 / 05</span>
        </div>
        <div className="inside-grid">
          <div className="inside-heading">
            <h2 id="inside-title">
              27 pages. <em>Real exercises.</em>
            </h2>
            <p>Every exercise has a real example underneath it so you always have something concrete to work from.</p>
            <div className="process-inline">
              {processSteps.map((step) => (
                <p key={step} className="process-inline-step">{step}</p>
              ))}
            </div>
          </div>
          <ol className="deliverables-list">
            {workbookOutcomes.map((item, i) => (
              <li className="deliverable-row" key={item}>
                <span>0{i + 1}</span>
                <p>{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 4. Example ── */}
      <section className="case-study section-pad" id="example" aria-labelledby="example-title">
        <div className="section-kicker">
          A REAL EXAMPLE <span>03 / 05</span>
        </div>
        <div className="case-study-intro">
          <div>
            <p className="case-study-label">ANONYMIZED CLIENT STORY</p>
            <h2 id="example-title">Different capabilities. <em>One valuable solution.</em></h2>
          </div>
          <p className="case-study-summary">
            An accountant with years on payroll, paying side clients, and a real ability to teach financial concepts to small business owners. Three complementary capabilities with no offer that brought them together into something a customer could buy.
          </p>
        </div>
        <div className="case-study-steps">
          <article className="case-study-step">
            <span>01</span>
            <h3>More than one capability</h3>
            <p>Accounting knowledge, client trust, and the ability to explain complex financial ideas clearly to non-accountants.</p>
          </article>
          <article className="case-study-step">
            <span>02</span>
            <h3>No offer to show for it</h3>
            <p>The capabilities were there. What was missing was a clear offer: who it was for, what problem it solved, and what the client would receive.</p>
          </article>
          <article className="case-study-step">
            <span>03</span>
            <h3>One integrated solution</h3>
            <p>Those capabilities came together into a single financial management service for small businesses. Not three separate services. One coherent thing a customer could understand and buy.</p>
          </article>
        </div>
        <div className="case-study-footer">
          <p>The same process applies whether you have one capability to package or several to combine.</p>
          <a href="#workbook-form" onClick={() => track('workbook_cta_clicked', { source: 'example_section' })}>
            Get the free workbook <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* ── 5. About ── */}
      <section className="about-workbook section-pad" id="about" aria-labelledby="about-title">
        <div className="section-kicker">
          ABOUT <span>04 / 05</span>
        </div>
        <div className="about-workbook-grid">
          <figure className="about-portrait">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Cinematic%20Creator%20Portrait%20with%20Warm%20Rim%20Light-YD6jISnSpNz4i4WuHmEQ7h5hmChwLd.png"
              alt="Olajide Igbalaye"
            />
            <figcaption>OLAJIDE IGBALAYE <span>·</span> DEVELOPER &amp; DESIGNER</figcaption>
          </figure>
          <div className="about-workbook-copy">
            <h2 id="about-title">
              I learned how offers work <em>the hard way.</em>
            </h2>
            <p>
              I am Olajide. I am a developer and designer with over 15 years of experience building products. Many of them never sold because I did not know how to find the right customer or explain the value clearly.
            </p>
            <p>
              I have also spent over a decade coaching and mentoring people through this. Having valuable capabilities and knowing how to package them commercially are two different things. That is what OfferHQ addresses.
            </p>
            <div className="about-links">
              <a href="https://www.linkedin.com/in/olajide-igbalaye/" target="_blank" rel="noreferrer" className="under-link">
                LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a href="https://jdev-live.vercel.app/" target="_blank" rel="noreferrer" className="under-link">
                See my work <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Sprint ── */}
      <section className="sprint section-pad" id="sprint" aria-labelledby="sprint-title">
        <div className="section-kicker">
          PAID SERVICE <span>WORK WITH OLAJIDE</span>
        </div>

        <div className="sprint-intro">
          <h2 id="sprint-title">
            Want help developing <em>your offer?</em>
          </h2>
          <p className="sprint-lead">
            The Offer Development Sprint is a private 7 to 14-day, 1-on-1 engagement for skilled professionals who have experience, evidence of demand, referrals or existing paid work and need help interpreting and packaging their capabilities into a clear commercial offer.
          </p>
        </div>

        <div className="sprint-deliverables">
          <div className="sprint-deliverables-heading">
            <h3>What you receive</h3>
            <p>Eight concrete outputs, including one revision round. Website development, advertising and other implementation work are separate services.</p>
          </div>
          <ol className="sprint-deliverables-list">
            {sprintDeliverables.map((item) => (
              <li key={item}>
                <span className="sprint-check" aria-hidden="true">
                  <Check size={14} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="sprint-price-cards">
          <article className="sprint-price-card">
            <span className="small-label">NIGERIA</span>
            <div className="sprint-price-amount">
              <strong>{formatPrice(ngn.foundingPrice, 'NGN')}</strong>
            </div>
            <div className="sprint-price-breakdown">
              <div className="sprint-price-row">
                <span>To begin (70%)</span>
                <strong>{formatPrice(ngn.foundingUpfront, 'NGN')}</strong>
              </div>
              <div className="sprint-price-row">
                <span>Before delivery (30%)</span>
                <strong>{formatPrice(ngn.foundingBalance, 'NGN')}</strong>
              </div>
            </div>
          </article>
          <article className="sprint-price-card">
            <span className="small-label">INTERNATIONAL</span>
            <div className="sprint-price-amount">
              <strong>{formatPrice(usd.foundingPrice, 'USD')}</strong>
            </div>
            <div className="sprint-price-breakdown">
              <div className="sprint-price-row">
                <span>To begin (70%)</span>
                <strong>{formatPrice(usd.foundingUpfront, 'USD')}</strong>
              </div>
              <div className="sprint-price-row">
                <span>Before delivery (30%)</span>
                <strong>{formatPrice(usd.foundingBalance, 'USD')}</strong>
              </div>
            </div>
          </article>
        </div>

        <div className="sprint-closing-cta">
          <div>
            <h3>Apply for the Sprint</h3>
            <p>Applications take about five minutes. We read every one and respond within a few days. Applying does not create a payment obligation.</p>
          </div>
          <a
            className="button button-dark"
            href="/apply"
            onClick={() => track('sprint_application_started', { source: 'sprint_section' })}
          >
            Apply now <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* ── 7. FAQ ── */}
      <section className="faq section-pad" id="questions" aria-labelledby="faq-title">
        <div className="section-kicker">
          QUESTIONS <span>05 / 05</span>
        </div>
        <div className="faq-grid">
          <h2 id="faq-title">Common questions</h2>
          <dl className="faq-list">
            {faqItems.map((item) => (
              <div className="faq-item" key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Closing CTA ── */}
      <section className="closing page-pad">
        <div className="closing-mark">FREE 27-PAGE WORKBOOK <span>→</span></div>
        <h2>
          Turn what you can do into an offer <em>the right customer can buy.</em>
        </h2>
        <p>27 pages. Practical exercises. Real examples.</p>
        <button
          className="button button-light"
          type="button"
          onClick={() => { track('workbook_cta_clicked', { source: 'closing' }); focusForm() }}
        >
          Get the workbook <ArrowUp size={16} aria-hidden="true" />
        </button>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#home" aria-label="OfferHQ, back to top">OI<span>.</span></a>
        <div className="footer-name">
          <strong>Olajide Igbalaye</strong>
          <span>OfferHQ</span>
        </div>
        <div className="footer-links">
          <a href="https://www.linkedin.com/in/olajide-igbalaye/" target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href="https://jdev-live.vercel.app/" target="_blank" rel="noreferrer">
            My work <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href="/apply" onClick={() => track('sprint_application_started', { source: 'footer' })}>
            Apply for the Sprint <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
        <span className="copyright">© {new Date().getFullYear()} OLAJIDE IGBALAYE</span>
      </footer>
    </main>
  )
}
