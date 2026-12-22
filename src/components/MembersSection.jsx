import {
  EXECUTIVE_TIERS,
  PG_REPRESENTATIVES,
  UG_REPRESENTATIVES,
} from '../data/unionData'
import './MembersSection.css'

function MemberAvatar({ photoUrl, monogram, alt, large = false }) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={alt}
        className={`member-avatar-img ${large ? 'is-large' : ''}`}
        loading="lazy"
      />
    )
  }
  return (
    <div className={`member-monogram ${large ? 'is-large' : ''}`} aria-hidden="true">
      <span>{monogram}</span>
    </div>
  )
}

export function MembersSection() {
  return (
    <section id="members" className="section members-section">
      <div className="container">
        {/* 1. Executive Committee */}
        <div id="executive-committee" className="members-group">
          <div className="section-header section-header-center">
            <h2 className="section-title">Executive Committee</h2>
            <p className="section-subtitle">
              The leadership of CET College Union 2026–27
            </p>
          </div>

          <div className="exec-pyramid">
            {EXECUTIVE_TIERS.map((group) => (
              <div key={group.tier} className={`exec-tier tier-${group.tier}`}>
                {group.members.map((member) => {
                  const isLead = group.tier === 1
                  return (
                    <article
                      key={member.id}
                      className={`member-card ${isLead ? 'is-chairperson' : ''}`}
                    >
                      <MemberAvatar
                        photoUrl={member.photoUrl}
                        monogram={member.monogram}
                        alt={member.role}
                        large={isLead}
                      />
                      <div className="member-card-meta">
                        <span className="member-role-pill">{member.role}</span>
                        <h3 className="member-name">{member.name}</h3>
                      </div>
                    </article>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="members-divider" aria-hidden="true" />

        {/* 2. UG Representatives */}
        <div id="ug-representatives" className="members-group">
          <div className="section-header section-header-center">
            <h2 className="section-title">UG Representatives</h2>
            <p className="section-subtitle">
              Undergraduate degree representatives across CET departments
            </p>
          </div>

          <div className="reps-grid">
            {UG_REPRESENTATIVES.map((rep) => (
              <article key={rep.id} className="rep-card">
                <div className="rep-badge-code" aria-hidden="true">
                  {rep.code}
                </div>
                <div className="rep-info">
                  <span className="rep-code">{rep.code}</span>
                  <h3 className="rep-title">{rep.department}</h3>
                  <p className="rep-sub">{rep.name} &bull; 2026–27</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="members-divider" aria-hidden="true" />

        {/* 3. PG Representatives */}
        <div id="pg-representatives" className="members-group">
          <div className="section-header section-header-center">
            <h2 className="section-title">PG Representatives</h2>
            <p className="section-subtitle">
              Postgraduate, MCA &amp; MBA degree representatives
            </p>
          </div>

          <div className="reps-grid reps-grid-pg">
            {PG_REPRESENTATIVES.map((rep) => (
              <article key={rep.id} className="rep-card rep-card-compact">
                <div className="rep-badge-code is-compact" aria-hidden="true">
                  {rep.code}
                </div>
                <div className="rep-info">
                  <h3 className="rep-title">{rep.program}</h3>
                  <p className="rep-sub">PG Degree Representative &bull; 2026–27</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
