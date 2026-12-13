import { useRef, useState } from 'react'
import AwardsLaurels from '../components/AwardsLaurels'
import Ext from '../components/Ext'
import MediaKitBand from '../components/MediaKitBand'
import { useSiteModals } from '../components/SiteModalContext'
import { adFilms, faqs, films, links, site, works } from '../data'
import { assetUrl } from '../version'

export default function Home() {
  const { openVideo, openBooking } = useSiteModals()
  const portraitRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false })

  const handlePointerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = portraitRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: Number(((0.5 - ny) * 6.5).toFixed(2)),
      ry: Number(((nx - 0.5) * 7.5).toFixed(2)),
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
      active: true,
    })
  }

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false })
  }

  const featureFilm = films[0]

  return (
    <>
      <section className="hero">
        <div>
          <p className="kicker">
            <Ext href={links.starPravah}>Star Pravah</Ext>
            {' · '}
            Theatre &amp; Ad Films
            {' · '}
            <Ext href={links.pune}>Pune</Ext>
          </p>
          <h1 lang="mr">आकाश नलावडे</h1>
          <p className="english-name">Akash Nalawade</p>
          <p className="lede lede-mr" lang="mr">
            मराठी दूरचित्रवाणी, चित्रपट व जाहिरात क्षेत्रातील अभिनेता. स्टार
            प्रवाहाच्या ‘सहकुटुंब सहपरिवार’मध्ये पश्या म्हणून घराघरात पोहोचले;
            नंतर ‘साधी माणसं’मध्ये सत्या ही मुख्य भूमिका साकारली. पुण्यात
            नाट्यशिक्षण घेतलेला कलाकार.
          </p>
          <p className="lede">
            Marathi television, film, and commercial actor known to households
            as Pashya in{' '}
            <Ext href={links.sahkutumb}>Sahkutumb Sahaparivar</Ext>, and later
            as Satya, the lead of{' '}
            <Ext href={links.sadhiManasa}>Sadhi Manasa</Ext>. A Lalit Kala
            Kendra-trained performer working across serials, cinema, stage, and
            ad films.
          </p>
          <div className="actions">
            <a className="btn btn-primary" href="/work/">
              View work
            </a>
            <a className="btn btn-ghost" href="/about/">
              About Akash
            </a>
          </div>
          <dl className="stats">
            <div>
              <dt>Debut</dt>
              <dd>2020</dd>
            </div>
            <div>
              <dt>Lead role</dt>
              <dd>2024</dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd>{site.base}</dd>
            </div>
          </dl>
        </div>
        <div className="portrait-stage">
          <div
            ref={portraitRef}
            className={`portrait ${tilt.active ? 'is-tilting' : ''}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
            style={{
              '--rx': `${tilt.rx}deg`,
              '--ry': `${tilt.ry}deg`,
              '--gx': `${tilt.gx}%`,
              '--gy': `${tilt.gy}%`,
            }}
          >
            <img
              src={assetUrl(site.images.hero)}
              alt={site.images.heroAlt}
              width="1200"
              height="1500"
              fetchPriority="high"
            />
            <span className="portrait-sheen" aria-hidden="true" />
            <p className="portrait-caption">Actor · पश्या · सत्या</p>
          </div>
        </div>
      </section>

      <section className="section" id="on-screen">
        <div className="section-head">
          <h2>On screen</h2>
          <p>
            Signature Star Pravah serials, Marathi cinema, and commercial
            campaigns. Tap play on any title to watch inline.
          </p>
        </div>
        <div className="cards">
          {works.map((show, index) => (
            <article
              className={`card ${index === 0 ? 'featured' : 'lead'}`}
              key={show.slug}
              data-reveal
            >
              <div className="card-media">
                <img
                  src={assetUrl(show.image)}
                  alt={show.imageAlt}
                  width="1200"
                  height="900"
                  loading="lazy"
                />
                {show.videoId && (
                  <button
                    type="button"
                    className="card-play-badge"
                    onClick={() => openVideo(show.videoId)}
                    aria-label={`Play video clip for ${show.title}`}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                    </svg>
                  </button>
                )}
              </div>
              <p className="meta">
                {show.channel} · {show.years.split('–')[0].trim()}
              </p>
              <h3 lang="mr">{show.titleMr}</h3>
              <p className="role">{show.role}</p>
              <p>{show.summary}</p>
              <div className="card-footer-actions">
                <a className="card-text-link" href={`/work/#${show.slug}`}>
                  Read credits →
                </a>
                {show.videoId && (
                  <button
                    type="button"
                    className="card-watch-btn"
                    onClick={() => openVideo(show.videoId)}
                  >
                    Watch clip ▶
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="home-highlights-row" data-reveal>
          {featureFilm && (
            <article className="highlight-tile">
              <p className="meta">Feature Film · 2022</p>
              <h3>
                <em>{featureFilm.title}</em> ({featureFilm.titleMr})
              </h3>
              <p>
                Portrayed {featureFilm.role} alongside Shashank Shende and
                Devika Daftardar.
              </p>
              <div className="tile-actions">
                <a href="/work/#rivanawayali">Read details →</a>
                {featureFilm.videoId && (
                  <button
                    type="button"
                    className="card-watch-btn"
                    onClick={() => openVideo(featureFilm.videoId)}
                  >
                    Watch trailer ▶
                  </button>
                )}
              </div>
            </article>
          )}
          <article className="highlight-tile">
            <p className="meta">Ad Films &amp; Commercials</p>
            <h3>Brand &amp; Television Campaigns</h3>
            <p>
              Television commercials and digital spots for{' '}
              {adFilms.map((ad) => ad.brand).join(', ')}.
            </p>
            <div className="tile-actions">
              <a href="/work/#ad-films">View ad films →</a>
              <button
                type="button"
                className="card-watch-btn"
                onClick={() => openBooking('brand')}
              >
                Brand enquiry →
              </button>
            </div>
          </article>
        </div>
      </section>

      <section className="section laurels-section" id="awards">
        <div className="section-head">
          <h2>Honours &amp; recognition</h2>
          <p>
            Verified television awards recognising his breakthrough portrayal of
            Prashant “Pashya” More in{' '}
            <Ext href={links.sahkutumb}>Sahkutumb Sahaparivar</Ext>.
          </p>
        </div>
        <AwardsLaurels />
      </section>

      <section className="quote-band" data-reveal>
        <blockquote>
          “Pashya received a lot of love. That role took me into people’s
          homes. I hope Satya finds the same love.”
        </blockquote>
        <cite>Akash Nalawade, on taking the lead in Sadhi Manasa</cite>
      </section>

      <MediaKitBand />

      <section className="section faq-section" id="faq" data-reveal>
        <div className="section-head">
          <h2>Frequently asked questions</h2>
          <p>
            Common questions about Akash Nalawade’s career, background, and contact details.
          </p>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <details className="faq-item" key={faq.question} open={index === 0}>
              <summary className="faq-question">
                <span>{faq.question}</span>
                <span className="faq-icon" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
