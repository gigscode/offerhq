import { ArrowUpRight, Check } from 'lucide-react'
import { PRICING, formatPrice } from '@/lib/pricing'

const deliverables = [
  'Skill and experience assessment',
  'Target customer definition',
  'Offer positioning and promise',
  'Pricing and delivery structure',
  'One-page offer document',
  'Sales introduction message',
  'Practical 14-day offer validation plan',
  'One consolidated revision round',
]

const processSteps = [
  {
    number: '01',
    title: 'You apply',
    description: 'Complete a short application so we can confirm the Sprint is right for where you are.',
  },
  {
    number: '02',
    title: 'We review and respond',
    description: 'We read your application and get back to you within a few days to discuss next steps.',
  },
  {
    number: '03',
    title: 'You pay the upfront amount',
    description: 'Once we agree to work together, you pay 70% upfront to begin. The 30% balance is due before final deliverables are released.',
  },
  {
    number: '04',
    title: 'We build your offer together',
    description: 'Over 7 to 14 days, we work through your skill, your customer, and your offer in a 1-on-1 done-with-you format.',
  },
  {
    number: '05',
    title: 'You receive your deliverables',
    description: 'On completion you receive your offer documents, your one-page offer, and your 14-day validation plan.',
  },
]

const faqItems = [
  {
    q: 'Who is this for?',
    a: 'Freelancers, consultants, skilled professionals, and people with day jobs who already have evidence that others pay for their skills, but struggle to package and sell their services. This is not a beginner skills-training course.',
  },
  {
    q: 'What is not included?',
    a: 'Website development, branding, advertising, automation, and other implementation work are separate services. The Sprint focuses entirely on defining and packaging your offer.',
  },
  {
    q: 'How long does it take?',
    a: 'The Sprint runs over 7 to 14 days depending on your availability and the complexity of your offer.',
  },
  {
    q: 'What is the payment structure?',
    a: 'You pay 70% upfront to begin. The remaining 30% is due before the final deliverables are released.',
  },
  {
    q: 'What is the founding-client price?',
    a: 'The first three clients in each currency qualify for a reduced founding-client price. This cannot be guaranteed until your application is reviewed and availability is confirmed.',
  },
  {
    q: 'What if I am not satisfied?',
    a: 'The Sprint includes one consolidated revision round. If you have concerns at any point, you raise them directly with Olajide.',
  },
  {
    q: 'What happens after I apply?',
    a: 'We review every application and respond within a few days. Applying does not guarantee acceptance and does not create a payment obligation.',
  },
]

export default function SprintSection() {
  const ngn = PRICING.NGN
  const usd = PRICING.USD

  return (
    <section className="sprint section-pad" id="sprint" aria-labelledby="sprint-title">
      <div className="section-kicker">
        OFFER DEVELOPMENT SPRINT <span>PAID SERVICE</span>
      </div>

      <div className="sprint-intro">
        <h2 id="sprint-title">
          Turn what you already know into a clear, properly packaged offer.
        </h2>
        <p className="sprint-lead">
          A 1-on-1, done-with-you service for skilled professionals who already have paying evidence but struggle to package and sell what they offer.
        </p>
        <a className="button button-dark sprint-cta" href="/apply">
          Apply for the Sprint <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>

      {/* Who it is for / not for */}
      <div className="sprint-fit-grid">
        <article className="sprint-fit-card sprint-fit-yes">
          <span className="small-label">FOR YOU IF</span>
          <p>Someone already pays you for what you know, and you are ready to package it properly so it can grow beyond your time.</p>
        </article>
        <article className="sprint-fit-card sprint-fit-no">
          <span className="small-label">NOT FOR YOU IF</span>
          <p>You have no skill people currently pay for, or you are looking for a shortcut to passive income without doing the positioning work.</p>
        </article>
      </div>

      {/* Deliverables */}
      <div className="sprint-deliverables">
        <div className="sprint-deliverables-heading">
          <h3>What you receive</h3>
          <p>Seven concrete deliverables, plus one revision round.</p>
        </div>
        <ol className="sprint-deliverables-list">
          {deliverables.map((item) => (
            <li key={item}>
              <span className="sprint-check" aria-hidden="true">
                <Check size={14} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Process */}
      <div className="sprint-process">
        <h3>How it works</h3>
        <div className="sprint-steps">
          {processSteps.map((step) => (
            <article className="sprint-step" key={step.number}>
              <span>{step.number}</span>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div className="sprint-pricing">
        <h3>Pricing</h3>
        <p className="sprint-pricing-note">
          Select the price that applies to you. We do not use automatic currency conversion.
        </p>
        <div className="sprint-price-cards">
          {/* Nigeria */}
          <article className="sprint-price-card">
            <div className="sprint-price-header">
              <span className="small-label">NIGERIA</span>
              <div className="sprint-price-amount">
                <strong>{formatPrice(ngn.foundingPrice, 'NGN')}</strong>
                <span>founding-client price</span>
              </div>
              <div className="sprint-price-standard">
                Standard price: {formatPrice(ngn.standardPrice, 'NGN')}
              </div>
            </div>
            <div className="sprint-price-breakdown">
              <div className="sprint-price-row">
                <span>Upfront (70%)</span>
                <strong>{formatPrice(ngn.foundingUpfront, 'NGN')}</strong>
              </div>
              <div className="sprint-price-row">
                <span>Balance (30%)</span>
                <strong>{formatPrice(ngn.foundingBalance, 'NGN')}</strong>
              </div>
            </div>
            <p className="sprint-price-note">
              First {ngn.maxFoundingClients} Nigerian clients qualify for the founding price. Availability confirmed on review, not before.
            </p>
          </article>

          {/* International */}
          <article className="sprint-price-card">
            <div className="sprint-price-header">
              <span className="small-label">INTERNATIONAL</span>
              <div className="sprint-price-amount">
                <strong>{formatPrice(usd.foundingPrice, 'USD')}</strong>
                <span>founding-client price</span>
              </div>
              <div className="sprint-price-standard">
                Standard price: {formatPrice(usd.standardPrice, 'USD')}
              </div>
            </div>
            <div className="sprint-price-breakdown">
              <div className="sprint-price-row">
                <span>Upfront (70%)</span>
                <strong>{formatPrice(usd.foundingUpfront, 'USD')}</strong>
              </div>
              <div className="sprint-price-row">
                <span>Balance (30%)</span>
                <strong>{formatPrice(usd.foundingBalance, 'USD')}</strong>
              </div>
            </div>
            <p className="sprint-price-note">
              First {usd.maxFoundingClients} international clients qualify for the founding price. Availability confirmed on review, not before.
            </p>
          </article>
        </div>
      </div>

      {/* FAQ */}
      <div className="sprint-faq">
        <h3>Questions about the Sprint</h3>
        <dl className="sprint-faq-list">
          {faqItems.map((item) => (
            <div className="sprint-faq-item" key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* CTA */}
      <div className="sprint-closing-cta">
        <div>
          <h3>Ready to build your offer?</h3>
          <p>Applications take about five minutes. We review every one and respond within a few days.</p>
        </div>
        <a className="button button-dark" href="/apply">
          Apply for the Sprint <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
