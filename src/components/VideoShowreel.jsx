import Ext from './Ext'
import { links, videos } from '../data'
import { useSiteModals } from './SiteModalContext'

export default function VideoShowreel() {
  const { openVideo } = useSiteModals()

  return (
    <section className="section showreel-section" id="showreel">
      <div className="section-head">
        <h2>Promos & trailer</h2>
        <p>
          Selected highlights from{' '}
          <Ext href={links.starPravah}>Star Pravah</Ext> serials and Marathi
          cinema. Tap any frame to play inline.
        </p>
      </div>
      <div className="reel-grid">
        {videos.map((clip) => (
          <button
            type="button"
            className="reel-card"
            key={clip.id}
            onClick={() => openVideo(clip.id)}
            aria-label={`Watch ${clip.title}`}
          >
            <div className="reel-thumb">
              <img
                src={clip.poster}
                alt={clip.posterAlt}
                width="1200"
                height="900"
                loading="lazy"
              />
              <span className="reel-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              </span>
              <span className="reel-badge">{clip.kind}</span>
            </div>
            <div className="reel-info">
              <p className="meta">
                {clip.channel} · {clip.year}
              </p>
              <h3>{clip.project}</h3>
              <p className="reel-title-mr" lang="mr">
                {clip.titleMr}
              </p>
              <p className="reel-caption">{clip.caption}</p>
              <span className="more">Play video ▶</span>
            </div>
          </button>
        ))}
      </div>
      <p className="cards-subnote">
        More full episodes and broadcast promos are archived on{' '}
        <Ext href={links.starPravahYouTube}>Star Pravah YouTube</Ext> and{' '}
        <Ext href={links.hotstar}>JioHotstar</Ext>.
      </p>
    </section>
  )
}
