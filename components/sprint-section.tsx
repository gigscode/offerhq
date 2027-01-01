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
    description: 'A short form so we can confirm the Sprint is right for where you are.',
  },
  {
    number: '02',
    title: 'We respond within a few days',
    description: 'We read every application and reach out to discuss fit and next steps.',
  },
  {
    number: '03',
    title: 'You pay 70% to begin',
    description: 'Once we agree to work together, the upfront payment starts the engagement. The 30% balance is due before final deliverables are released.',
  },
  {
    number: '04',
    title: 'We build your offer together',
    description: '7 to 14 days, 1-on-1, done with you. We work through your capabilities, your customer, and how to position and package what you do.',
  },
  {
    number: '05',
    title: 'You receive your deliverables',
    description: 'Your offer documents, one-page offer, and 14-day validation plan — ready to use.',
  },
]

const faqItems = [
  {
    q: 'Does this work if I have multiple skills or several possible offers?',
    a: 'Yes. The Sprint is designed for exactly that situation. We work out which capabilities are most relevant to which customers, whether they combine into one offer or sit better as separate services, and how to present whatever we develop clearly.',
  },
  {
    q: 'What is not included?',
    a: 'Website development, branding, advertising, automation and other implementation work are separate services. The Sprint focuses entirely on defining and packaging your offer. Implementation work is scoped and quoted separately.',
  },
  {
    q: 'What if I am not satisfied?',
    a: 'The Sprint includes one consolidated revision round. If you have concerns at any point, you raise them directly with Olajide.',
  },
  {
    q: 'What happens after I apply?',
    a: 'We review every application and respond within a few days. Applying does not guarantee acceptance and does not create a payment obligation.',
  },
  {
    q: 'Can I apply if I am outside Nigeria?',
    a: 'Yes. Select your preferred currency on the application form. The price shown will apply to your engagement.',
  },
]

export default function SprintSection() {
  const ngn = PRICING.NGN
  const usd = PRICING.USD

  return (
    <section className="sprint section-pad" id="sprint" aria-labelledby="sprint-title">
      <div className="section-kicker">
        OFFER DEVELOPMENT SPRINT <span>WORK WITH OLAJIDE</span>
      </div>

      <div className="sprint-intro">
        <h2 id="sprint-title">
          Your capabilities deserve a clear commercial shape.
        </h2>
        <p className="sprint-lead">
          A 7 to 14-day, 1-on-1 engagement for skilled professionals who have real experience and evidence of demand but struggle to package what they offer into something customers can clearly understand and buy.
        </p>
        <a className="button button-dark sprint-cta" href="/apply">
          Apply now <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>

      {/* Deliverables */}
      <div className="sprint-deliverables">
        <div className="sprint-deliverables-heading">
          <h3>What you walk away with</h3>
          <p>Eight concrete outputs from the engagement, including one revision round.</p>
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
        <h3>Investment</h3>
        <p className="sprint-pricing-note">
          Choose the price that applies to you. We do not use automatic currency conversion.
        </p>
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
      </div>

      {/* FAQ */}
      <div className="sprint-faq">
        <h3>A few more things</h3>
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
          <h3>Ready to work on this?</h3>
          <p>Applications take about five minutes. We read every one and respond within a few days.</p>
        </div>
        <a className="button button-dark" href="/apply">
          Apply now <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
