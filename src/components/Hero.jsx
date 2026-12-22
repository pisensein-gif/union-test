import { useEffect, useState } from 'react'
import { ArrowRightIcon } from './Icons'
import './Hero.css'

const LINES = [
  { text: 'FOR THE', accent: false, start: 0 },
  { text: 'STUDENTS OF', accent: false, start: 7 },
  { text: 'CET', accent: true, start: 18 },
]

const TOTAL_CHARS = LINES.reduce((sum, line) => sum + line.text.length, 0)

export function Hero() {
  const [typedCount, setTypedCount] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return TOTAL_CHARS
    }
    return 0
  })

  useEffect(() => {
    if (typedCount >= TOTAL_CHARS) return undefined
    const timer = window.setTimeout(
      () => setTypedCount((prev) => prev + 1),
      typedCount === 0 ? 220 : 58,
    )
    return () => window.clearTimeout(timer)
  }, [typedCount])

  const scrollToCouncil = () => {
    const el = document.getElementById('members')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const lineSlices = LINES.map((line) => {
    const take = Math.max(0, Math.min(line.text.length, typedCount - line.start))
    return {
      ...line,
      visibleText: line.text.slice(0, take),
      length: take,
    }
  })

  const activeLineIndex =
    typedCount >= TOTAL_CHARS
      ? LINES.length - 1
      : Math.max(
          0,
          lineSlices.findIndex((slice, idx) => {
            const isLast = idx === LINES.length - 1
            return slice.length < LINES[idx].text.length || isLast
          }),
        )

  return (
    <section
      className="hero-editorial"
      aria-label="Aazadi CET College Union 2026-27 Hero"
    >
      <div className="hero-stage">
        <div className="hero-content-wrap">
          <div className="hero-copy-block">
            <h1 className="hero-title" aria-label="FOR THE STUDENTS OF CET">
              <span className="hero-title-ghost" aria-hidden="true">
                {LINES.map((line) => (
                  <span
                    key={line.text}
                    className={line.accent ? 'hero-title-accent' : undefined}
                  >
                    {line.text}
                  </span>
                ))}
              </span>

              <span className="hero-title-typed" aria-hidden="true">
                {lineSlices.map((slice, idx) => {
                  const showCursor = idx === activeLineIndex
                  if (!slice.visibleText && !showCursor) {
                    return null
                  }
                  return (
                    <span
                      key={slice.text}
                      className={`hero-title-line ${
                        slice.accent ? 'hero-title-accent' : ''
                      }`}
                    >
                      <span>{slice.visibleText}</span>
                      {showCursor && (
                        <span
                          className={`hero-cursor ${
                            typedCount === 0 || typedCount >= TOTAL_CHARS ? 'is-idle' : ''
                          }`}
                        />
                      )}
                    </span>
                  )
                })}
              </span>
            </h1>

            <p className="hero-subtitle">
              Official student representative body of the College of Engineering
              Trivandrum — championing student welfare, arts, culture, technology, and
              campus life.
            </p>

            <button
              type="button"
              className="hero-cta-btn"
              onClick={scrollToCouncil}
            >
              <span>EXPLORE COUNCIL</span>
              <ArrowRightIcon size={16} />
            </button>
          </div>
        </div>

        <div className="hero-artwork-layer">
          <picture className="hero-picture">
            <source
              media="(max-width: 639px)"
              srcSet={`${import.meta.env.BASE_URL}aazadi-hero-banner-mobile.png`}
            />
            <img
              src={`${import.meta.env.BASE_URL}aazadi-hero-banner.png`}
              alt="Aazadi — CET College Union 2026–27 minimal maroon line-art illustration of the College of Engineering Trivandrum main building"
              className="hero-banner-img"
            />
          </picture>
        </div>
      </div>
    </section>
  )
}
