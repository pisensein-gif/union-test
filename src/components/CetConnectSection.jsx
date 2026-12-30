import {
  ArrowRightIcon,
  CalendarIcon,
  MapPinIcon,
  MessageSquareIcon,
} from './Icons'
import './CetConnectSection.css'

const DIALOGUE_DOMAINS = [
  {
    code: '01',
    title: 'Engineering',
    detail: 'Strengthening core technical education, labs, and curriculum.',
  },
  {
    code: '02',
    title: 'Research',
    detail: 'Advancing innovation, public R&D, and academic inquiry at CET.',
  },
  {
    code: '03',
    title: 'Economics',
    detail: 'Sustainable public funding and equitable access to higher education.',
  },
  {
    code: '04',
    title: 'Policy',
    detail: 'Defending CET’s identity and governance as a premier public institution.',
  },
  {
    code: '05',
    title: 'Industry',
    detail: 'Connecting campus talent with real-world societal and industrial needs.',
  },
]

export function CetConnectSection({ onOpenSuggestion, onNavigate }) {
  return (
    <section className="section cet-connect-section">
      <div className="container">
        <div className="cet-connect-hero-card">
          <div className="cet-connect-poster-col">
            <div className="cet-connect-poster-frame">
              <img
                src={`${import.meta.env.BASE_URL}cet-connect-future-of-cet.jpg`}
                alt="Seminar: Future of CET — January 4th, 2 PM at CETAA Hall, College Union 2026-27"
                className="cet-connect-poster-img"
              />
            </div>
          </div>

          <div className="cet-connect-copy-col">
            <div className="cet-connect-badges">
              <span className="cet-connect-pill is-primary">Seminar</span>
              <span className="cet-connect-pill">Est. 1939 &bull; 89th Year</span>
              <span className="cet-connect-pill">College Union 2026–27</span>
            </div>

            <h2 className="cet-connect-title">Future of CET</h2>

            <div className="cet-connect-meta-grid">
              <div className="cet-connect-meta-item">
                <CalendarIcon size={16} />
                <div>
                  <span>Date &amp; Time</span>
                  <strong>January 4th &bull; 2:00 PM</strong>
                </div>
              </div>

              <div className="cet-connect-meta-item">
                <MapPinIcon size={16} />
                <div>
                  <span>Venue</span>
                  <strong>CETAA Hall, CET</strong>
                </div>
              </div>
            </div>

            <blockquote className="cet-connect-quote">
              “Are we brave enough and wise enough to grasp this opportunity and
              accept the challenge of the future?”
            </blockquote>

            <div className="cet-connect-paragraphs">
              <p>
                Born in 1939, even before independent India&apos;s tryst with destiny
                was realized, the College of Engineering Trivandrum came into
                existence as a public education institution. As CET steps into the
                89th year of its glorious life, we are reminded of Nehru&apos;s
                enduring question as we look ahead.
              </p>
              <p>
                The College Union warmly invites students, faculty, alumni, and the
                public to the <strong>Future of CET</strong> — a collective dialogue
                bringing together distinguished voices from engineering, research,
                economics, policy, and industry.
              </p>
              <p>
                Together, we seek to confront the challenges facing CET, defend its
                legacy as a public institution, and shape a vision that upholds its
                identity, strengthens its excellence, and honours its commitment to
                society. <strong>All are welcome.</strong>
              </p>
            </div>

            <div className="cet-connect-actions">
              {onOpenSuggestion && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onOpenSuggestion}
                >
                  <MessageSquareIcon size={16} />
                  <span>Share Ideas / Feedback</span>
                </button>
              )}
              {onNavigate && (
                <button
                  type="button"
                  className="btn btn-outline-maroon"
                  onClick={() => onNavigate('contact')}
                >
                  <span>Contact Union Desk</span>
                  <ArrowRightIcon size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="cet-connect-domains-wrap">
          <div className="section-header section-header-center">
            <span className="eyebrow">Collective Dialogue</span>
            <h2 className="section-title">Charting the Future Together</h2>
            <p className="section-subtitle">
              Bringing together voices across five pillars to strengthen CET’s legacy
              and public mission.
            </p>
          </div>

          <div className="cet-connect-domains-grid">
            {DIALOGUE_DOMAINS.map((domain) => (
              <article key={domain.code} className="cet-connect-domain-card">
                <span className="cet-connect-domain-num">{domain.code}</span>
                <h3>{domain.title}</h3>
                <p>{domain.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
