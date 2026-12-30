import { UNION_META } from '../data/unionData'
import { InstagramIcon, MailIcon } from './Icons'
import './Footer.css'

export function Footer({ onNavigate, onOpenSuggestion }) {
  const go = (e, view, anchor) => {
    e.preventDefault()
    onNavigate(view, anchor)
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="footer-brand-row">
              <span className="footer-crest-wrap">
                <img
                  src={`${import.meta.env.BASE_URL}collegeLogo.jpg`}
                  alt="CET Crest"
                  className="footer-crest"
                />
              </span>
              <div>
                <span className="footer-brand-ml" lang="ml">
                  {UNION_META.brandMl}
                </span>
                <span className="footer-brand-title">{UNION_META.title}</span>
              </div>
            </div>
            <p className="footer-copy">
              Official student representative body of the {UNION_META.college} —
              championing student welfare, arts, culture, technology, and campus life.
            </p>
          </div>

          <div className="footer-links-col">
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-links">
              <li>
                <a href="#/#members" onClick={(e) => go(e, 'home', 'members')}>
                  Council Members
                </a>
              </li>
              <li>
                <a href="#/updates" onClick={(e) => go(e, 'updates')}>
                  Union Updates
                </a>
              </li>
              <li>
                <a href="#/news" onClick={(e) => go(e, 'news')}>
                  News &amp; Events
                </a>
              </li>
              <li>
                <a href="#/future-of-cet" onClick={(e) => go(e, 'future-of-cet')}>
                  Future of CET
                </a>
              </li>
              <li>
                <a href="#/contact" onClick={(e) => go(e, 'contact')}>
                  Contact Us
                </a>
              </li>
              <li>
                <a
                  href="#/suggestions"
                  onClick={(e) => {
                    e.preventDefault()
                    onOpenSuggestion?.()
                  }}
                >
                  Suggestions &amp; Complaints
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-connect-col">
            <h3 className="footer-heading">Connect</h3>
            <p className="footer-copy">{UNION_META.location}</p>
            <div className="footer-connect-links">
              <a href={`mailto:${UNION_META.email}`}>
                <MailIcon size={15} />
                <span>{UNION_META.email}</span>
              </a>
              <a
                href={UNION_META.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon size={15} />
                <span>{UNION_META.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; 2026 {UNION_META.brandEn} ({UNION_META.brandMl}) — {UNION_META.title}.
          </p>
          <p>{UNION_META.college}</p>
        </div>
      </div>
    </footer>
  )
}
