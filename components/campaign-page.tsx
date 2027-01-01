'use client'

import { useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, CircleCheck, Copy, Download, ExternalLink, LockKeyhole } from 'lucide-react'
import CaseStudySection from './case-study-section'
import SprintSection from './sprint-section'

const workbookItems = [
  'A clear picture of what you can do and where it already creates value for others',
  'An honest view of where you want to be in twelve months',
  'Five principles that help you turn capabilities into commercial offers',
  'A one-page offer built around a real customer and a problem they want solved',
  'A 14-day plan to put your offer in front of the right people',
]

const howItWorksSteps = [
  {
    number: 'UNDERSTAND',
    title: 'See what you actually have.',
    description: 'Map your skills, experience, and the evidence that people already trust what you do. Many people underestimate this step — and undervalue themselves because of it.',
  },
  {
    number: 'CONNECT',
    title: 'Find out how your capabilities fit together.',
    description: 'Sometimes one skill becomes the offer. Sometimes three or four work together to solve a bigger problem better than any single one could. The workbook helps you see both.',
  },
  {
    number: 'POSITION',
    title: 'Identify the right customer and the real problem.',
    description: 'An offer is only as clear as the person it is for and the problem it solves. You work out who that is and what they are actually trying to achieve.',
  },
  {
    number: 'PACKAGE',
    title: 'Define what you offer and what it costs.',
    description: 'Scope, deliverables, price, and the value the customer receives. This is where your capabilities stop being a CV and start being something a customer can buy.',
  },
  {
    number: 'TEST',
    title: 'Put it in front of real people.',
    description: 'Send your one-page offer to five people who already trust you. Real feedback is faster and more useful than perfecting it in private.',
  },
]

const questions = [
  {
    question: 'Is it really free?',
    answer:
      'Yes. Enter your first name and email to unlock the instant download right on this page. I will only send you email updates if you tick the optional box on the form.',
  },
  {
    question: 'Do I need existing paying clients to use this?',
    answer:
      'Not necessarily. The workbook is most useful when you have some experience, a skill, or evidence that people value what you do — even if that is just referrals, unpaid work people found genuinely helpful, or a job where others rely on your judgement. If you have no marketable experience yet, this is probably not the right starting point.',
  },
  {
    question: 'Do I need AI?',
    answer: 'No. The workbook shows where AI saves you time and where it should not be trusted.',
  },
  {
    question: 'Can I fill it on my phone?',
    answer:
      'Some phone PDF viewers cannot type into fields. You can start right away using the 5-minute mobile summary on the download screen, and open the full 27-page workbook on a laptop or print it when you are ready.',
  },
]

function isValidEmail(email: string) {
  const normalized = email.trim()
  return normalized.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
}

function track(event: string) {
  window.dispatchEvent(new CustomEvent('campaign-event', { detail: { event } }))
}

// TODO: set NEXT_PUBLIC_WHATSAPP_NUMBER to switch on the WhatsApp audit-call button.
// Use digits only, international format, no plus sign or spaces (e.g. 2348012345678).
// Add it to .env.local for local runs, and to the Vercel project env vars for production.
// Until it is set, the WhatsApp button is hidden and only the LinkedIn link is shown.
const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')
const whatsappAuditHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      'Hi Olajide, I just downloaded the workbook and would like details on the 90-Minute Audit Call.',
    )}`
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

  function focusForm() {
    setMenuOpen(false)
    const formElement = document.getElementById('workbook-form')
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    window.setTimeout(() => {
      firstNameInputRef.current?.focus()
    }, 200)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const trimmedName = firstName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setError('Please enter your first name.')
      return
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (
      submittedEmailRef.current &&
      trimmedEmail.toLowerCase() === submittedEmailRef.current
    ) {
      setError('We already have this email on file. Your download link is ready above.')
      return
    }

    setSaving(true)

    try {
      const response = await fetch('/api/workbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: trimmedName,
          email: trimmedEmail,
          emailUpdatesConsent,
        }),
      })

      const result: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        const message =
          typeof result === 'object' &&
          result !== null &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : 'We could not unlock the workbook right now. Please try again.'
        throw new Error(message)
      }

      const returnedUrl =
        typeof result === 'object' &&
        result !== null &&
        'downloadUrl' in result &&
        typeof result.downloadUrl === 'string'
          ? result.downloadUrl
          : ''

      if (!returnedUrl) {
        throw new Error('The download link was not returned. Please try again.')
      }

      const wasExisting =
        typeof result === 'object' &&
        result !== null &&
        'alreadyRequested' in result &&
        result.alreadyRequested === true

      setAlreadyRequested(wasExisting)
      setDownloadUrl(returnedUrl)
      submittedEmailRef.current = trimmedEmail.toLowerCase()
      track('Workbook unlocked')
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'We could not unlock the workbook right now. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function copyDownloadLink() {
    if (!downloadUrl) return
    const fullUrl = new URL(downloadUrl, window.location.origin).toString()
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2500)
    } catch {
      setCopiedLink(false)
    }
  }

  return (
    <main>
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="Olajide Igbalaye, home">
          OI<span>.</span>
        </a>
        <button
          className={menuOpen ? 'menu-toggle is-open' : 'menu-toggle'}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="menu-toggle-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
        </button>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <a href="#problem" onClick={() => setMenuOpen(false)}>
            The problem
          </a>
          <a href="#inside" onClick={() => setMenuOpen(false)}>
            What you get
          </a>
          <a href="#example" onClick={() => setMenuOpen(false)}>
            Example
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
          <a href="#questions" onClick={() => setMenuOpen(false)}>
            Questions
          </a>
          <a href="#sprint" onClick={() => setMenuOpen(false)}>
            Work with Olajide
          </a>
          <button className="nav-cta" type="button" onClick={focusForm}>
            Get the workbook <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="hero workbook-hero page-pad" id="home">
        <div className="workbook-hero-grid">
          <div className="workbook-hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> OLAJIDE IGBALAYE <span className="eyebrow-divider">/</span> FREE WORKBOOK
            </div>
            <h1>
              Your skills are valuable. <span>Help people understand how.</span>
            </h1>
            <p className="hero-intro">
              You may have one strong skill, several complementary abilities, or years of experience across different fields. OfferHQ helps you understand where your capabilities create value and package them into clear offers the right customers can recognise and buy.
            </p>
            <div className="availability">
              <span className="availability-mark">
                <CircleCheck size={16} aria-hidden="true" />
              </span>
              <span>
                <strong>27-page fillable PDF</strong>
                <small>With a real example under every exercise</small>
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
                      This email is already in our records. No problem at all. Your download link is ready below.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="small-label">INSTANT DOWNLOAD READY</span>
                    <h2>Your workbook is ready.</h2>
                    <p>Your details are saved. Download your copy below.</p>
                  </>
                )}
                <div className="workbook-download-actions">
                  <a
                    className="button button-dark"
                    href={downloadUrl}
                    download="From-Trapped-Skill-to-Paid-Program-Workbook.pdf"
                    onClick={() => track('Workbook downloaded')}
                  >
                    <Download size={17} aria-hidden="true" /> Download the workbook (PDF)
                  </a>
                  <div className="workbook-secondary-links">
                    <a
                      className="text-link"
                      href={downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in new tab <ExternalLink size={14} aria-hidden="true" />
                    </a>
                    <button className="copy-link-button" type="button" onClick={copyDownloadLink}>
                      <Copy size={14} aria-hidden="true" /> {copiedLink ? 'Link copied' : 'Copy link for laptop'}
                    </button>
                  </div>
                </div>
                <div className="workbook-quickstart">
                  <span className="small-label">START RIGHT HERE ON YOUR PHONE (5-MINUTE VERSION)</span>
                  <h3>You cannot always type into a PDF on a phone. You can still start now.</h3>
                  <div className="quickstart-formula">
                    <span>THE 1-SENTENCE OFFER FORMULA</span>
                    <p>I help [specific person] get [clear result] in [set time] for [clear price].</p>
                  </div>
                  <p className="quickstart-reminder">
                    Write a rough version in your phone notes first, then read it to a friend who does not do your kind
                    of work. If they immediately understand what you sell, you are ready for the full 27-page workbook.
                  </p>
                </div>
                <div className="workbook-audit-card">
                  <span className="small-label">WANT DIRECT HELP?</span>
                  <h3>Build your offer with Olajide.</h3>
                  <p>
                    If you work through the workbook and still feel stuck — on pricing, on how to describe what you do,
                    on turning conversations into paying clients — there is a 7 to 14-day engagement where we build
                    your offer together, 1-on-1.
                  </p>
                  <div className="audit-actions">
                    <a
                      className="button button-dark"
                      href="#sprint"
                      onClick={() => track('Sprint from download clicked')}
                    >
                      See the Offer Development Sprint <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    {whatsappAuditHref && (
                      <a
                        className="text-link audit-linkedin-link"
                        href={whatsappAuditHref}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => track('Audit WhatsApp opened')}
                      >
                        Quick question? Message on WhatsApp <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                    {!whatsappAuditHref && (
                      <a
                        className="text-link audit-linkedin-link"
                        href="https://www.linkedin.com/in/olajide-igbalaye/"
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => track('Audit LinkedIn opened')}
                      >
                        Or message Olajide on LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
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
                  <p className="workbook-card-desc">A practical, fillable workbook to help you interpret your skills and experience, identify the people who need them, and develop an offer you can confidently present.</p>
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
                    onChange={(event) => {
                      setFirstName(event.target.value)
                      if (error) setError('')
                    }}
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
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (error) setError('')
                    }}
                  />
                </label>

                <label className="workbook-consent">
                  <input
                    type="checkbox"
                    checked={emailUpdatesConsent}
                    onChange={(event) => setEmailUpdatesConsent(event.target.checked)}
                  />
                  <span>Optional: send me occasional updates from Olajide.</span>
                </label>

                {error && (
                  <p className="workbook-error" role="alert">
                    {error}
                  </p>
                )}

                <button className="button button-dark workbook-submit" type="submit" disabled={saving}>
                  {saving ? 'Preparing workbook...' : 'Get the workbook'} <ArrowRight size={17} aria-hidden="true" />
                </button>

                <p className="workbook-under-button">Free. Print it, or fill it on a laptop.</p>
                <p className="workbook-privacy-footnote">
                  <LockKeyhole size={14} aria-hidden="true" /> Your details stay private. Instant download on the next
                  screen.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="problem section-pad" id="problem" aria-labelledby="problem-title">
        <div className="section-kicker">
          THE PROBLEM YOU MAY NOT SEE <span>01 / 05</span>
        </div>
        <div className="problem-grid">
          <h2 id="problem-title">
            The work exists. <em>The offer does not.</em>
          </h2>
          <div className="problem-copy">
            <p>
              You are good at what you do. People come to you. Some of them pay you. But most of your work comes through people who already know you, and when it stops, so does the income.
            </p>
            <p className="problem-highlight">That is proof of value. It is not a commercial offer.</p>
            <p>
              Maybe you have one skill and no idea how to package it. Maybe you have several — development, design, strategy, teaching, finance, operations — and cannot explain how they fit together or which ones to lead with. Maybe you have spent years building real expertise across different fields and still cannot describe what you do in a way that makes someone want to buy it.
            </p>
            <p>
              The problem is rarely the capabilities. It is the absence of a clear offer built around a customer and a problem they recognise.
            </p>
          </div>
        </div>
      </section>

      <section className="inside section-pad" id="inside" aria-labelledby="inside-title">
        <div className="section-kicker">
          WHAT YOU GET <span>02 / 05</span>
        </div>
        <div className="inside-grid">
          <div className="inside-heading">
            <h2 id="inside-title">
              Five things you leave <em>with.</em>
            </h2>
            <p>Every exercise has a real example underneath it. You are never staring at a blank box wondering what to write.</p>
          </div>
          <ol className="deliverables-list">
            {workbookItems.map((item, index) => (
              <li className="deliverable-row" key={item}>
                <span>0{index + 1}</span>
                <p>{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="how-it-works section-pad" id="how-it-works" aria-labelledby="how-title">
        <div className="section-kicker">
          THE PROCESS <span>03 / 05</span>
        </div>
        <div className="how-heading">
          <h2 id="how-title">
            From capabilities to offer. <em>In five steps.</em>
          </h2>
          <p className="how-subhead">The result may be one focused service, several distinct offers, or a single integrated solution built from multiple capabilities. The workbook works for all three.</p>
        </div>
        <div className="how-steps how-steps-five">
          {howItWorksSteps.map((step) => (
            <article className="how-step" key={step.number}>
              <span className="how-step-word-label">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <CaseStudySection />

      <section className="about-workbook section-pad" id="about" aria-labelledby="about-title">
        <div className="section-kicker">
          ABOUT <span>05 / 05</span>
        </div>
        <div className="about-workbook-grid">
          <figure className="about-portrait">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Cinematic%20Creator%20Portrait%20with%20Warm%20Rim%20Light-YD6jISnSpNz4i4WuHmEQ7h5hmChwLd.png"
              alt="Olajide Igbalaye smiling in a black shirt"
            />
            <figcaption>
              OLAJIDE IGBALAYE <span>·</span> DEVELOPER &amp; DESIGNER
            </figcaption>
          </figure>
          <div className="about-workbook-copy">
            <h2 id="about-title">
              I learned how offers work <em>the hard way.</em>
            </h2>
            <p>
              I am Olajide. I am a developer and designer. Over 25 years I have built more than 100 tech products, and
              many of them never sold. I did not know how to find the person with the problem, or how to say it
              clearly. I learned that the hard way.
            </p>
            <p>
              For more than a decade I have also coached and counseled people through stuck seasons. That is the work
              I bring to this: now I help skilled people identify what they have, find the right customers, and package their work into clear commercial offers.
            </p>
            <div className="about-links">
              <a
                href="https://www.linkedin.com/in/olajide-igbalaye/"
                target="_blank"
                rel="noreferrer"
                className="under-link"
              >
                LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a href="https://jdev-live.vercel.app/" target="_blank" rel="noreferrer" className="under-link">
                See my work <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="faq section-pad" id="questions" aria-labelledby="faq-title">
        <div className="section-kicker">
          QUESTIONS <span>FAQ</span>
        </div>
        <div className="faq-grid">
          <h2 id="faq-title">Common questions</h2>
          <dl className="faq-list">
            {questions.map((item) => (
              <div className="faq-item" key={item.question}>
                <dt>{item.question}</dt>
                <dd>{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <SprintSection />

      <section className="closing page-pad">
        <div className="closing-mark">
          FREE 27-PAGE WORKBOOK <span>→</span>
        </div>
        <h2>
          Turn what you can do into an offer <em>the right customer can buy.</em>
        </h2>
        <p>27 pages. Fillable. A real example under every exercise. Print it, or fill it on a laptop.</p>
        <button className="button button-light" type="button" onClick={focusForm}>
          Get the workbook <ArrowUp size={16} aria-hidden="true" />
        </button>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#home" aria-label="Olajide Igbalaye, back to top">
          OI<span>.</span>
        </a>
        <div className="footer-name">
          <strong>Olajide Igbalaye</strong>
          <span>Free workbook for skilled people</span>
        </div>
        <div className="footer-links">
          <a href="https://www.linkedin.com/in/olajide-igbalaye/" target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href="https://jdev-live.vercel.app/" target="_blank" rel="noreferrer">
            My work <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href="/apply">
            Apply for the Sprint <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
        <span className="copyright">© {new Date().getFullYear()} OLAJIDE IGBALAYE</span>
      </footer>
    </main>
  )
}
