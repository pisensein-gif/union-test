import { useCallback, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { AdminPage } from './components/AdminPage'
import { CetConnectSection } from './components/CetConnectSection'
import { ContactSection } from './components/ContactSection'
import { EventsSection } from './components/EventsSection'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { MembersSection } from './components/MembersSection'
import { Navbar } from './components/Navbar'
import { SuggestionModal } from './components/SuggestionModal'
import { UpdatesSection } from './components/UpdatesSection'
import { auth } from './firebase/config'

function parseHash() {
  const hash = window.location.hash || '#/'
  if (hash.startsWith('#/updates')) return 'updates'
  if (hash.startsWith('#/news')) return 'news'
  if (hash.startsWith('#/future-of-cet') || hash.startsWith('#/cet-connect')) {
    return 'future-of-cet'
  }
  if (hash.startsWith('#/contact')) return 'contact'
  if (hash.startsWith('#/admin')) return 'admin'
  return 'home'
}

function App() {
  const [activeView, setActiveView] = useState(parseHash)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [suggestionOpen, setSuggestionOpen] = useState(() => {
    const hash = window.location.hash || ''
    return hash.startsWith('#/suggestions') || hash.startsWith('#/complaints')
  })

  useEffect(() => {
    const viewMeta = {
      home: {
        title: 'ആസാദി — CET College Union 2026–27 | College of Engineering Trivandrum',
        description:
          'Official portal of Aazadi (ആസാദി) — CET College Union 2026–27, representing students of the College of Engineering Trivandrum.',
        image: '/aazadi-hero-poster.png',
      },
      'future-of-cet': {
        title: 'Future of CET — Seminar & Discussion | CET College Union 2026–27',
        description:
          'January 4th, 2:00 PM at CETAA Hall. Join students, faculty, alumni, and leading experts to chart the future of CET as a public institution.',
        image: '/cet-connect-future-of-cet.jpg',
      },
      updates: {
        title: 'Union Updates & Circulars | CET College Union 2026–27',
        description:
          'Resolutions, open desk hours, club calls, and official notices from Aazadi — CET College Union 2026–27.',
        image: '/aazadi-hero-poster.png',
      },
      news: {
        title: 'News & Events | CET College Union 2026–27',
        description:
          'Flagship festivals, cultural nights, technical showcases, and union highlights across CET.',
        image: '/aazadi-hero-poster.png',
      },
      contact: {
        title: 'Contact the Union | CET College Union 2026–27',
        description:
          'Reach the 2026–27 Executive Council or share campus feedback with CET College Union.',
        image: '/aazadi-hero-poster.png',
      },
      admin: {
        title: 'Admin Portal | CET College Union 2026–27',
        description: 'Union administration portal for reviewing student submissions.',
        image: '/aazadi-hero-poster.png',
      },
    }

    const current = viewMeta[activeView] || viewMeta.home
    document.title = current.title

    const origin = window.location.origin
    const setMeta = (selector, attr, val) => {
      const el = document.querySelector(selector)
      if (el) el.setAttribute(attr, val)
    }

    setMeta('meta[name="description"]', 'content', current.description)
    setMeta('meta[property="og:title"]', 'content', current.title)
    setMeta('meta[property="og:description"]', 'content', current.description)
    setMeta('meta[property="og:image"]', 'content', `${origin}${current.image}`)
    setMeta('meta[property="og:url"]', 'content', window.location.href)
    setMeta('meta[name="twitter:title"]', 'content', current.title)
    setMeta('meta[name="twitter:description"]', 'content', current.description)
    setMeta('meta[name="twitter:image"]', 'content', `${origin}${current.image}`)
  }, [activeView])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash || ''
      if (hash.startsWith('#/suggestions') || hash.startsWith('#/complaints')) {
        setSuggestionOpen(true)
      }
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

  const openSuggestionModal = useCallback(() => {
    setSuggestionOpen(true)
  }, [])

  return (
    <div
      className="app-shell"
      style={{
        '--page-banner-bg': `url("${import.meta.env.BASE_URL}aazadi-hero-banner.png")`,
      }}
    >
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenSuggestion={openSuggestionModal}
      />

      <main className="app-main">
        {activeView === 'home' && (
          <>
            <Hero />
            <MembersSection />
            <ContactSection compact onOpenSuggestion={openSuggestionModal} />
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

        {activeView === 'future-of-cet' && (
          <>
            <div className="page-banner">
              <div className="container page-banner-inner">
                <span className="eyebrow">Public Dialogue</span>
                <h1 className="page-banner-title">Future of CET</h1>
                <p className="page-banner-desc">
                  Charting the future of the College of Engineering Trivandrum as a
                  public institution in its 89th year — bringing together students,
                  faculty, alumni, and leading experts.
                </p>
              </div>
            </div>
            <CetConnectSection onOpenSuggestion={openSuggestionModal} />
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
            <ContactSection onOpenSuggestion={openSuggestionModal} />
          </>
        )}

        {activeView === 'admin' && (
          <>
            <div className="page-banner">
              <div className="container page-banner-inner">
                <span className="eyebrow">Union Administration</span>
                <h1 className="page-banner-title">Complaints &amp; Suggestions Desk</h1>
                <p className="page-banner-desc">
                  Review, filter, and track status for student suggestions and
                  complaints submitted to Aazadi — CET College Union 2026–27.
                </p>
              </div>
            </div>
            <AdminPage user={user} authReady={authReady} />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} onOpenSuggestion={openSuggestionModal} />

      <SuggestionModal
        isOpen={suggestionOpen}
        onClose={() => setSuggestionOpen(false)}
        user={user}
      />
    </div>
  )
}

export default App
