import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { booking, nav, site, studio } from '../data'
import BookingModal from './BookingModal'
import Ext from './Ext'
import SiteModalContext from './SiteModalContext'
import VideoModal from './VideoModal'

export default function Layout({ page, children }) {
  const year = new Date().getFullYear()
  const [activeVideoId, setActiveVideoId] = useState(null)
  const [bookingConfig, setBookingConfig] = useState({ open: false, type: 'appearance' })
  const [showTop, setShowTop] = useState(false)
  const [isNearFooter, setIsNearFooter] = useState(false)
  const footerRef = useRef(null)

  const openVideo = useCallback((id) => {
    setBookingConfig((prev) => ({ ...prev, open: false }))
    setActiveVideoId(id)
  }, [])

  const openBooking = useCallback((defaultType = 'appearance') => {
    setActiveVideoId(null)
    setBookingConfig({
      open: true,
      type: typeof defaultType === 'string' ? defaultType : 'appearance',
    })
  }, [])

  const closeBooking = useCallback(() => {
    setBookingConfig((prev) => ({ ...prev, open: false }))
  }, [])

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 360)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const footerEl = footerRef.current
    if (!footerEl || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        setIsNearFooter(entries.some((entry) => entry.isIntersecting))
      },
      { threshold: 0.05 }
    )
    observer.observe(footerEl)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') return

    const targets = [...document.querySelectorAll('[data-reveal]')]
    if (!targets.length) return

    const belowFold = targets.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.94)
    belowFold.forEach((el) => el.classList.add('reveal-pending'))

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending')
            entry.target.classList.add('reveal-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    )

    belowFold.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [page])

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const modalContext = useMemo(
    () => ({ openVideo, openBooking }),
    [openVideo, openBooking]
  )

  const hasWhatsapp = Boolean(booking.whatsappNumber && booking.whatsappNumber.trim())

  return (
    <SiteModalContext.Provider value={modalContext}>
      <div className="layout">
        <a className="skip" href="#content">
          Skip to content
        </a>
        <header className="site-header">
          <a className="brand" href="/">
            <span className="monogram" aria-hidden="true">
              आ
            </span>
            <span className="brand-text">
              <strong>Akash Nalawade</strong>
              <span>Marathi actor</span>
            </span>
          </a>
          <nav className="nav" aria-label="Primary">
            {nav.map((link) => (
              <a
                key={link.id}
                href={link.href}
                aria-current={page === link.id ? 'page' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </header>
        <main id="content">{children}</main>
        <footer className="site-footer" ref={footerRef}>
          <div className="footer-grid">
            <div className="footer-brand">
              <p className="footer-mark" lang="mr">
                {site.nameMr}
              </p>
              <p className="footer-official">Official website</p>
            </div>
            <div className="footer-links">
              <nav aria-label="Explore">
                <h2>Explore</h2>
                <ul>
                  {nav.map((link) => (
                    <li key={link.id}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                  <li>
                    <a href="/work/#contact">Events</a>
                  </li>
                </ul>
              </nav>
              <nav aria-label="Site">
                <h2>Site</h2>
                <ul>
                  <li>
                    <a href="/terms/">Terms</a>
                  </li>
                  <li>
                    <a href="/credits/">Credits</a>
                  </li>
                  <li>
                    <a href="/sitemap/">Sitemap</a>
                  </li>
                </ul>
              </nav>
              <nav aria-label="Connect">
                <h2>Connect</h2>
                <ul>
                  <li>
                    <Ext href={site.instagram}>Instagram</Ext>
                  </li>
                  <li>
                    <Ext href={site.facebook}>Facebook</Ext>
                  </li>
                  <li>
                    <a href={site.emailHref}>Enquiries</a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          <div className="footer-bar">
            <p>
              © {year} {site.name}. All rights reserved.
            </p>
            <p className="footer-credit">
              This website is designed and developed by{' '}
              <Ext href={studio.url}>{studio.name}</Ext>.
            </p>
          </div>
        </footer>
      </div>

      {!activeVideoId && !bookingConfig.open && (
        <div
          className={`floating-dock ${isNearFooter ? 'is-near-footer' : ''}`}
          aria-label="Quick actions"
        >
          {showTop && (
            <button
              type="button"
              className="top-btn"
              onClick={scrollToTop}
              aria-label="Move to top"
              title="Move to top"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="18 15 12 9 6 15" />
              </svg>
            </button>
          )}
          <button
            type="button"
            className={`floating-cta ${hasWhatsapp ? 'is-whatsapp' : ''}`}
            onClick={() => openBooking('appearance')}
            aria-label="Open official appearances and management enquiries"
          >
            <span className="floating-cta-dot" aria-hidden="true" />
            <svg
              className="floating-cta-icon"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <span className="floating-cta-label">
              {hasWhatsapp ? 'WhatsApp' : 'Enquire'}
            </span>
          </button>
        </div>
      )}

      <VideoModal
        videoId={activeVideoId}
        onSelect={setActiveVideoId}
        onClose={() => setActiveVideoId(null)}
      />
      <BookingModal
        isOpen={bookingConfig.open}
        initialType={bookingConfig.type}
        onClose={closeBooking}
      />
    </SiteModalContext.Provider>
  )
}
