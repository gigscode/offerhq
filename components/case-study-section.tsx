import { ArrowUp } from 'lucide-react'

const highlights = [
  {
    number: '01',
    title: 'More than one capability',
    description: 'Years of accounting work, side clients who trusted her, and a natural ability to explain complex financial ideas to non-accountants.',
  },
  {
    number: '02',
    title: 'No offer to show for it',
    description: 'The combination of skills was there. What was missing was a clear offer — who it was for, what problem it solved, and what the client would receive.',
  },
  {
    number: '03',
    title: 'One integrated solution',
    description: 'The offer we built brought her capabilities together into a single financial management service for small businesses. Not three separate services — one coherent thing a client could understand and buy.',
  },
]

export default function CaseStudySection() {
  return (
    <section className="case-study section-pad" id="example" aria-labelledby="case-study-title">
      <div className="section-kicker">
        A REAL EXAMPLE <span>04 / 05</span>
      </div>
      <div className="case-study-intro">
        <div>
          <p className="case-study-label">ANONYMIZED CLIENT STORY</p>
          <h2 id="case-study-title">Her capabilities were there. The offer was not.</h2>
        </div>
        <p className="case-study-summary">
          An accountant with years on payroll, paying side clients, and a real ability to teach financial concepts to small business owners. Three complementary capabilities — and no offer that brought them together into something a customer could buy.
        </p>
      </div>
      <div className="case-study-steps">
        {highlights.map((item) => (
          <article className="case-study-step" key={item.number}>
            <span>{item.number}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
      <div className="case-study-footer">
        <p>The same process applies whether you have one capability to package or several to combine into a single coherent offer.</p>
        <a href="#workbook-form">
          Get the free workbook <ArrowUp size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
