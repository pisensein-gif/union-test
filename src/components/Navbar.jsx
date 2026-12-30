import { useEffect, useState } from 'react'
import { UNION_META } from '../data/unionData'
import { CloseIcon, MenuIcon, MessageSquareIcon } from './Icons'
import './Navbar.css'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#/' },
  { id: 'members', label: 'Members', href: '#/#members' },
  { id: 'future-of-cet', label: 'Future of CET', href: '#/future-of-cet', featured: true },
  { id: 'updates', label: 'Union Updates', href: '#/updates' },
  { id: 'news', label: 'News & Events', href: '#/news' },
  { id: 'contact', label: 'Contact Us', href: '#/contact' },
]

export function Navbar({ activeView, onNavigate, onOpenSuggestion }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLinkClick = (e, item) => {
    e.preventDefault()
    setMobileOpen(false)
    if (item.id === 'members') {
      onNavigate('home', 'members')
    } else {
      onNavigate(item.id)
    }
  }

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-inner">
        <a
          href="#/"
          className="nav-brand"
          onClick={(e) => {
            e.preventDefault()
            setMobileOpen(false)
            onNavigate('home')
          }}
        >
          <span className="nav-crest-wrap">
            <img
              src={`${import.meta.env.BASE_URL}collegeLogo.jpg`}
              alt="College of Engineering Trivandrum Logo"
              className="nav-crest"
            />
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-title">College Union 2026-27</span>
            <span className="nav-brand-sub">{UNION_META.college}</span>
          </span>
        </a>

        <nav className="nav-desktop" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              (item.id === 'home' && activeView === 'home') ||
              (item.id !== 'home' && item.id !== 'members' && activeView === item.id)
            return (
              <a
                key={item.id}
                href={item.href}
                className={`nav-link ${item.featured ? 'is-featured' : ''} ${isActive ? 'is-active' : ''}`}
                onClick={(e) => handleLinkClick(e, item)}
              >
                {item.label}
              </a>
            )
          })}
          <button
            type="button"
            className="nav-action-btn"
            onClick={() => {
              setMobileOpen(false)
              onOpenSuggestion?.()
            }}
          >
            <MessageSquareIcon size={15} />
            <span>Suggestions</span>
          </button>
        </nav>

        <button
          type="button"
          className="nav-mobile-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="nav-mobile-drawer" aria-label="Mobile navigation">
          <div className="nav-mobile-list">
            {NAV_ITEMS.map((item) => {
              const isActive =
                (item.id === 'home' && activeView === 'home') ||
                (item.id !== 'home' && item.id !== 'members' && activeView === item.id)
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`nav-mobile-link ${item.featured ? 'is-featured' : ''} ${isActive ? 'is-active' : ''}`}
                  onClick={(e) => handleLinkClick(e, item)}
                >
                  {item.label}
                </a>
              )
            })}
            <button
              type="button"
              className="nav-mobile-action"
              onClick={() => {
                setMobileOpen(false)
                onOpenSuggestion?.()
              }}
            >
              <MessageSquareIcon size={16} />
              <span>Suggestions &amp; Complaints</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
