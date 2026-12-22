import { useMemo, useState } from 'react'
import { UNION_UPDATES } from '../data/unionData'
import { ArrowRightIcon, CalendarIcon, ChevronDownIcon } from './Icons'
import './UpdatesSection.css'

function formatDate(dateStr) {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function UpdatesSection({ preview = false, onNavigate }) {
  const [expandedIds, setExpandedIds] = useState(() => new Set(['upd-1']))
  const [selectedCategory, setSelectedCategory] = useState('All')

  const categories = useMemo(
    () => ['All', ...new Set(UNION_UPDATES.map((item) => item.category))],
    [],
  )

  const items = useMemo(() => {
    const filtered =
      selectedCategory === 'All'
        ? UNION_UPDATES
        : UNION_UPDATES.filter((item) => item.category === selectedCategory)
    return preview ? filtered.slice(0, 3) : filtered
  }, [preview, selectedCategory])

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <section className={`section ${preview ? 'section-tinted' : ''}`}>
      <div className="container">
        {preview ? (
          <div className="updates-preview-head">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="eyebrow">Circulars &amp; Notices</span>
              <h2 className="section-title">Union Updates</h2>
              <p className="section-subtitle">
                Official announcements, council resolutions, and campus desk hours.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline-maroon"
              onClick={() => onNavigate('updates')}
            >
              <span>All Communications</span>
              <ArrowRightIcon size={16} />
            </button>
          </div>
        ) : categories.length > 1 ? (
          <div className="updates-filter-bar" role="group" aria-label="Filter updates by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`updates-filter-pill ${selectedCategory === cat ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : null}

        {items.length === 0 ? (
          <div className="updates-empty-card">
            <span className="eyebrow">Stay Tuned</span>
            <h2 className="updates-empty-title">Updates Coming Soon</h2>
            <p className="updates-empty-desc">
              Official announcements, council resolutions, and circulars from College Union
              2026–27 will be published here shortly.
            </p>
          </div>
        ) : (
          <div className="updates-list">
            {items.map((update) => {
              const isExpanded = expandedIds.has(update.id)
              const hasMore = update.paragraphs.length > 1

              return (
                <article key={update.id} className="update-card">
                  <div className="update-body-wrap">
                    <div className="update-meta">
                      <span className="update-category">{update.category}</span>
                      <span className="update-date">
                        <CalendarIcon size={14} />
                        <span>{formatDate(update.publishedAt)}</span>
                      </span>
                    </div>

                    <h3 className="update-title">{update.title}</h3>

                    <div className="update-paragraphs">
                      <p>{update.paragraphs[0]}</p>
                      {isExpanded &&
                        update.paragraphs
                          .slice(1)
                          .map((para, index) => <p key={index}>{para}</p>)}
                    </div>

                    {hasMore && (
                      <button
                        type="button"
                        className="update-toggle-btn"
                        onClick={() => toggleExpand(update.id)}
                        aria-expanded={isExpanded}
                      >
                        <span>{isExpanded ? 'Show less' : 'Read full circular'}</span>
                        <ChevronDownIcon size={16} rotated={isExpanded} />
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
