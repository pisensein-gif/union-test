import { UNION_META } from '../data/unionData'
import { InstagramIcon, MailIcon } from './Icons'
import './DroppingSoon.css'

export function DroppingSoon() {
  return (
    <div className="dropping-stage">
      <div className="dropping-artwork" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}aazadi-mobile-building.png`}
          alt=""
          className="dropping-artwork-img"
        />
      </div>

      <main className="dropping-main">
        <section
          className="dropping-window"
          aria-labelledby="dropping-soon-heading"
        >
          <header className="dropping-window-bar">
            <div className="dropping-college-lockup">
              <span className="dropping-crest-wrap">
                <img
                  src={`${import.meta.env.BASE_URL}collegeLogo.jpg`}
                  alt="College of Engineering Trivandrum Crest"
                  className="dropping-crest"
                />
              </span>
              <span className="dropping-college-name">{UNION_META.college}</span>
            </div>

            <span className="dropping-status-pill">
              <span className="dropping-status-dot" aria-hidden="true" />
              <span>Dropping Soon</span>
            </span>
          </header>

          <div className="dropping-window-body">
            <div className="dropping-logo-frame">
              <img
                src={`${import.meta.env.BASE_URL}aazadi-logo.png`}
                alt="ആസാദി — Aazadi College Union 2026–27 Logo"
                className="dropping-azadi-logo"
              />
            </div>

            <div className="dropping-divider" aria-hidden="true" />

            <span className="dropping-eyebrow">Official Union Portal</span>

            <h1 id="dropping-soon-heading" className="dropping-title">
              Dropping <span className="dropping-title-accent">Soon</span>
            </h1>

            <div className="dropping-connect" aria-label="Official contact channels">
              <a
                href={UNION_META.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dropping-connect-link"
              >
                <InstagramIcon size={16} />
                <span>{UNION_META.instagramHandle}</span>
              </a>
              <a
                href={`mailto:${UNION_META.email}`}
                className="dropping-connect-link"
              >
                <MailIcon size={16} />
                <span>{UNION_META.email}</span>
              </a>
            </div>
          </div>

          <footer className="dropping-window-footer">
            <span>
              &copy; 2026 {UNION_META.brandEn} ({UNION_META.brandMl}) &mdash;{' '}
              {UNION_META.shortTitle}
            </span>
          </footer>
        </section>
      </main>
    </div>
  )
}

