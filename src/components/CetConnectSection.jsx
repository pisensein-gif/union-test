import {
  CalendarIcon,
  ExternalLinkIcon,
  MapPinIcon,
  MessageSquareIcon,
  VideoIcon,
} from './Icons'
import './CetConnectSection.css'

// Replace with the live Zoom URL when available; leave empty to show "Coming Soon".
const ZOOM_MEETING_URL = ''

const AGENDA_ROWS = [
  {
    id: 'opening',
    time: '2:00 PM',
    time24: '14:00',
    session: 'Seminar: Future of CET',
    subtitle: 'Inaugural address & vision dialogue on CET as a public institution',
    areas: [],
    speakers: [
      {
        name: 'College Union 2026–27',
        role: 'Students, Faculty, Alumni & Public Welcome',
      },
    ],
  },
  {
    id: 'break',
    time: '3:00 PM',
    time24: '15:00',
    session: 'Break',
    subtitle: 'Refreshments & informal networking',
    areas: [],
    speakers: [],
    isBreak: true,
  },
  {
    id: 'panel',
    time: '4:15 PM',
    time24: '16:15',
    session: 'Panel Discussion',
    subtitle: 'Key Discussion Areas',
    areas: [
      'Research & Teaching',
      'Social Impact & Policy',
      'Innovation & Entrepreneurship',
    ],
    speakersGroupLabel: 'Our Panel Members',
    speakers: [
      {
        name: 'Dr. Deepak Rajendraprasad',
        role: 'Associate Professor, IIT Palakkad',
      },
      {
        name: 'Dr. Birenjith P. S.',
        role: 'Assistant Professor, IIT Palakkad',
      },
      {
        name: 'Dr. Jayan Jose Thomas',
        role: 'Professor, IIT Delhi',
      },
      {
        name: 'Er. Unni Bhaskaran',
        role: 'Managing Director, UNO Technology Pvt. Ltd.',
      },
    ],
  },
  {
    id: 'alumni-qa',
    time: '4:45 PM',
    time24: '16:45',
    session: 'Q&A with Industry Leaders & Alumni',
    subtitle: 'Alumni speakers from US, EU, Asia & India',
    areas: [],
    speakersGroupLabel: 'Alumni Speakers',
    speakers: [
      {
        name: 'Abraham George',
        role: 'Software Architect, Microsoft',
      },
      {
        name: 'Sreeram Hariharan',
        role: 'Engineering Manager, Google',
      },
      {
        name: 'Sreeji Gopinathan',
        role: 'CEO, SKG Advisory & Board Member, Orient Tiles',
      },
      {
        name: 'Thang Ibrahim',
        role: 'Engineering Leader, Apple',
      },
      {
        name: 'Rohith Ramakrishnan',
        role: 'CTO, Qosmic',
      },
    ],
  },
]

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

export function CetConnectSection({ onOpenSuggestion }) {
  return (
    <section className="section cet-connect-section">
      <div className="container">
        <div className="cet-connect-hero-card">
          <div className="cet-connect-poster-col">
            <div className="cet-connect-poster-frame">
              <img
                src={`${import.meta.env.BASE_URL}cet-connect-future-of-cet.jpg`}
                alt="Seminar & Discussion: Future of CET — January 4th, 2 PM at CETAA Hall, College Union 2026-27"
                className="cet-connect-poster-img"
              />
            </div>
          </div>

          <div className="cet-connect-copy-col">
            <div className="cet-connect-badges">
              <span className="cet-connect-pill is-primary">
                Seminar &amp; Discussion
              </span>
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
                89th year of its glorious life, we are reminded of Nehru, who famously
                asked this enduring question.
              </p>
              <p>
                Join students, faculty, alumni and leading experts from engineering,
                research, economics, policy and industry as we chart the future of
                CET as a public institution. Together, we seek to confront the
                challenges facing CET, defend its legacy, and shape a vision that
                upholds its identity, strengthens its excellence, and honours its
                commitment to society. <strong>All are welcome.</strong>
              </p>
            </div>

            <div className="cet-connect-actions">
              {ZOOM_MEETING_URL ? (
                <a
                  href={ZOOM_MEETING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <VideoIcon size={16} />
                  <span>Join via Zoom</span>
                  <ExternalLinkIcon size={14} />
                </a>
              ) : (
                <span className="cet-connect-zoom-soon" aria-label="Zoom link coming soon">
                  <VideoIcon size={16} />
                  <span>Zoom Link &mdash; Coming Soon</span>
                </span>
              )}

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
            </div>
          </div>
        </div>

        {/* Agenda & Speakers Table */}
        <div className="cet-agenda-wrap">
          <div className="section-header section-header-center">
            <span className="eyebrow">Schedule &amp; Lineup</span>
            <h2 className="section-title">Agenda &amp; Speakers</h2>
            <p className="section-subtitle">
              January 4th at CETAA Hall &mdash; panel discussion and live Q&amp;A with
              academics, policy thinkers, and global CET alumni leaders.
            </p>
          </div>

          <div className="cet-agenda-table-card">
            <table className="cet-agenda-table">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Session &amp; Discussion Areas</th>
                  <th scope="col">Speakers &amp; Panel Members</th>
                </tr>
              </thead>
              <tbody>
                {AGENDA_ROWS.map((row) => (
                  <tr
                    key={row.id}
                    className={row.isBreak ? 'is-break-row' : undefined}
                  >
                    <td className="cet-agenda-time-cell" data-label="Time">
                      <span className="cet-agenda-time">{row.time}</span>
                      <span className="cet-agenda-time24">{row.time24} hrs</span>
                    </td>

                    <td
                      className="cet-agenda-session-cell"
                      data-label="Session"
                    >
                      <strong className="cet-agenda-session-title">
                        {row.session}
                      </strong>
                      {row.subtitle && (
                        <span className="cet-agenda-session-sub">
                          {row.subtitle}
                        </span>
                      )}
                      {row.areas.length > 0 && (
                        <ul className="cet-agenda-areas">
                          {row.areas.map((area) => (
                            <li key={area}>{area}</li>
                          ))}
                        </ul>
                      )}
                    </td>

                    <td
                      className="cet-agenda-speakers-cell"
                      data-label="Speakers"
                    >
                      {row.speakersGroupLabel && (
                        <span className="cet-agenda-group-label">
                          {row.speakersGroupLabel}
                        </span>
                      )}
                      {row.speakers.length > 0 ? (
                        <ul className="cet-agenda-speakers-list">
                          {row.speakers.map((sp) => (
                            <li key={sp.name}>
                              <strong>{sp.name}</strong>
                              <span>{sp.role}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="cet-agenda-muted">&mdash;</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Collective Dialogue Pillars */}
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
