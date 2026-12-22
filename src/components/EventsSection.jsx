//dcfsdfcsdzf
import { useEffect, useMemo, useState } from 'react'
import { UNION_EVENTS } from '../data/unionData'
import { ArrowRightIcon, CalendarIcon, CloseIcon, MapPinIcon } from './Icons'
import './EventsSection.css'

function formatEventDate(dateStr) {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function EventsSection({ preview = false, onNavigate }) {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [activeTag, setActiveTag] = useState('All')

  const tags = useMemo(
    () => ['All', ...new Set(UNION_EVENTS.map((evt) => evt.tag))],
    [],
  )

  const events = useMemo(() => {
    const list =
      activeTag === 'All'
        ? UNION_EVENTS
        : UNION_EVENTS.filter((evt) => evt.tag === activeTag)
    return preview ? list.slice(0, 3) : list
  }, [activeTag, preview])

  useEffect(() => {
    if (!selectedEvent) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedEvent(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [selectedEvent])

  return (
    <section className="section">
      <div className="container">
        {preview ? (
          <div className="events-preview-head">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="eyebrow">Calendar &amp; Stories</span>
              <h2 className="section-title">Latest Events &amp; Fests</h2>
              <p className="section-subtitle">
                From the Aazadi inauguration to Dhwani, Drishti, Sargam, and CET Night.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline-maroon"
              onClick={() => onNavigate('news')}
            >
              <span>View All Events</span>
              <ArrowRightIcon size={16} />
            </button>
          </div>
        ) : tags.length > 1 ? (
          <div className="events-filter-bar" role="group" aria-label="Filter events">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`events-filter-pill ${activeTag === tag ? 'is-active' : ''}`}
                onClick={() => setActiveTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        ) : null}

        {events.length === 0 ? (
          <div className="events-empty-card">
            <span className="eyebrow">Stay Tuned</span>
            <h2 className="events-empty-title">News &amp; Events Coming Soon</h2>
            <p className="events-empty-desc">
              Campus festivals, cultural nights, and union event announcements for 2026–27
              will appear here shortly.
            </p>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((evt) => (
              <article
                key={evt.id}
                className="event-card"
                onClick={() => setSelectedEvent(evt)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedEvent(evt)
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Open details for ${evt.title}`}
              >
                <div className="event-media">
                  {evt.coverImageUrl ? (
                    <img
                      src={evt.coverImageUrl}
                      alt={evt.title}
                      className="event-cover-img"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="event-cover-banner"
                      style={evt.gradient ? { background: evt.gradient } : undefined}
                      aria-hidden="true"
                    >
                      <span className="event-banner-ml" lang="ml">
                        ആസാദി
                      </span>
                      <span className="event-banner-label">{evt.tag}</span>
                    </div>
                  )}
                  <span className="event-tag-badge">{evt.tag}</span>
                </div>

                <div className="event-card-body">
                  <span className="event-date-chip">
                    <CalendarIcon size={13} />
                    <span>{formatEventDate(evt.eventDate)}</span>
                  </span>
                  <h3 className="event-title">{evt.title}</h3>
                  <p className="event-excerpt">{evt.excerpt}</p>
                  <span className="event-read-more">
                    <span>View details</span>
                    <ArrowRightIcon size={15} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedEvent && (
        <div
          className="event-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEvent(null)
          }}
        >
          <div className="event-modal">
            <div className="event-modal-header">
              <div>
                <span className="event-modal-tag">{selectedEvent.tag}</span>
                <h3 id="event-modal-title" className="event-modal-title">
                  {selectedEvent.title}
                </h3>
                <div className="event-modal-meta">
                  <span>
                    <CalendarIcon size={14} />
                    <span>{formatEventDate(selectedEvent.eventDate)}</span>
                  </span>
                  <span>
                    <MapPinIcon size={14} />
                    <span>{selectedEvent.venue}</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="event-modal-close"
                aria-label="Close event details"
                onClick={() => setSelectedEvent(null)}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="event-modal-scroll">
              {selectedEvent.coverImageUrl ? (
                <div className="event-modal-image-wrap">
                  <img
                    src={selectedEvent.coverImageUrl}
                    alt={selectedEvent.title}
                    className="event-modal-image"
                  />
                </div>
              ) : (
                <div
                  className="event-modal-banner"
                  style={
                    selectedEvent.gradient
                      ? { background: selectedEvent.gradient }
                      : undefined
                  }
                >
                  <span className="event-banner-ml" lang="ml">
                    ആസാദി
                  </span>
                  <span className="event-banner-sub">CET College Union 2026–27</span>
                </div>
              )}

              <div className="event-modal-content">
                {selectedEvent.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
