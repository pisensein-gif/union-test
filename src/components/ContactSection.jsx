import { EXECUTIVE_TIERS, UNION_META } from '../data/unionData'
import { InstagramIcon, MailIcon, MessageSquareIcon } from './Icons'
import './ContactSection.css'

const KEY_LEADS = [
  EXECUTIVE_TIERS[0].members[0],
  EXECUTIVE_TIERS[1].members[0],
  EXECUTIVE_TIERS[1].members[1],
]

export function ContactSection({ compact = false, onOpenSuggestion }) {
  return (
    <section className={`section ${compact ? 'section-tinted' : ''}`}>
      <div className="container">
        {compact && (
          <div className="section-header section-header-center">
            <span className="eyebrow">Connect</span>
            <h2 className="section-title">Get in Touch with the Union</h2>
            <p className="section-subtitle">
              Questions, club proposals, or campus concerns — reach the Aazadi 2026–27
              office bearers directly.
            </p>
          </div>
        )}

        <div className="contact-official-grid">
          <div className="contact-highlight-card">
            <span className="contact-badge">Official Union Desk</span>
            <h3>College Union Office</h3>
            <p>
              {UNION_META.college}, {UNION_META.location}
            </p>
            <div className="contact-desk-actions">
              <a href={`mailto:${UNION_META.email}`} className="contact-email-btn">
                <MailIcon size={17} />
                <span>{UNION_META.email}</span>
              </a>
              {onOpenSuggestion && (
                <button
                  type="button"
                  className="contact-suggestion-btn"
                  onClick={onOpenSuggestion}
                >
                  <MessageSquareIcon size={16} />
                  <span>Suggestion / Complaint Box</span>
                </button>
              )}
            </div>
          </div>

          <a
            href={UNION_META.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-social-card"
          >
            <div className="contact-social-icon">
              <InstagramIcon size={22} />
            </div>
            <div className="contact-social-copy">
              <span className="contact-social-kicker">Official Instagram</span>
              <strong>{UNION_META.instagramHandle}</strong>
              <p>Event drops, live updates, Dhwani &amp; Drishti reels</p>
            </div>
          </a>
        </div>

        <div className="contact-leads-grid">
          {KEY_LEADS.map((lead) => (
            <article key={lead.id} className="contact-lead-card">
              <span className="contact-lead-role">{lead.role}</span>
              <h4 className="contact-lead-name">{lead.name}</h4>
              <a href={`mailto:${lead.email}`} className="contact-lead-mail">
                <MailIcon size={15} />
                <span>{lead.email}</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
