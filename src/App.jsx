import { useCallback, useEffect, useState } from 'react'
import { ContactSection } from './components/ContactSection'
import { DroppingSoon } from './components/DroppingSoon'
import { EventsSection } from './components/EventsSection'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { MembersSection } from './components/MembersSection'
import { Navbar } from './components/Navbar'
import { UpdatesSection } from './components/UpdatesSection'

// Temporary pre-launch lock: set to false when ready to open the full site.
const DROPPING_SOON_MODE = true

function parseHash() {
  const hash = window.location.hash || '#/'
  if (hash.startsWith('#/updates')) return 'updates'
  if (hash.startsWith('#/news')) return 'news'
  if (hash.startsWith('#/contact')) return 'contact'
  return 'home'
}

function App() {
  const [activeView, setActiveView] = useState(parseHash)

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(parseHash())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const handleNavigate = useCallback((view, anchor) => {
    setActiveView(view)
    const nextHash =
      view === 'home' ? (anchor ? `#/#${anchor}` : '#/') : `#/${view}`
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash)
    }

    if (view === 'home' && anchor) {
      requestAnimationFrame(() => {
        const el = document.getElementById(anchor)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  if (DROPPING_SOON_MODE) {
    return <DroppingSoon />
  }

  return (
    <div
      className="app-shell"
      style={{
        '--page-banner-bg': `url("${import.meta.env.BASE_URL}aazadi-hero-banner.png")`,
      }}
    >
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <main className="app-main">
        {activeView === 'home' && (
          <>
            <Hero />
            <MembersSection />
            <ContactSection compact />
          </>
        )}

        {activeView === 'updates' && (
          <>
            <div className="page-banner">
              <div className="container page-banner-inner">
                <span className="eyebrow">Official Communications</span>
                <h1 className="page-banner-title">Union Updates &amp; Circulars</h1>
                <p className="page-banner-desc">
                  Resolutions, open desk hours, club calls, and official notices from
                  Aazadi — CET College Union 2026–27.
                </p>
              </div>
            </div>
            <UpdatesSection onNavigate={handleNavigate} />
          </>
        )}

        {activeView === 'news' && (
          <>
            <div className="page-banner">
              <div className="container page-banner-inner">
                <span className="eyebrow">Campus Calendar</span>
                <h1 className="page-banner-title">News &amp; Events</h1>
                <p className="page-banner-desc">
                  Flagship festivals, cultural nights, technical showcases, and union
                  highlights across CET.
                </p>
              </div>
            </div>
            <EventsSection onNavigate={handleNavigate} />
          </>
        )}

        {activeView === 'contact' && (
          <>
            <div className="page-banner">
              <div className="container page-banner-inner">
                <span className="eyebrow">Connect &amp; Support</span>
                <h1 className="page-banner-title">Contact the Union</h1>
                <p className="page-banner-desc">
                  Reach the 2026–27 Executive Council, submit club proposals, or share
                  student welfare feedback directly.
                </p>
              </div>
            </div>
            <ContactSection />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  )
}

export default App
