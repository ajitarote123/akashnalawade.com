import { useEffect } from 'react'
import Ext from './Ext'
import { links, videos } from '../data'

export default function VideoModal({ videoId, onSelect, onClose }) {
  const activeVideo = videos.find((v) => v.id === videoId) || null

  useEffect(() => {
    if (!activeVideo) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeVideo, onClose])

  if (!activeVideo) return null

  const embedUrl = `https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`
  const watchUrl = `https://www.youtube.com/watch?v=${activeVideo.youtubeId}`

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={activeVideo.title}
      onClick={onClose}
    >
      <div className="video-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="kicker">
              {activeVideo.channel} · {activeVideo.kind}
            </p>
            <h2>{activeVideo.title}</h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close video player"
          >
            ✕
          </button>
        </div>

        <div className="video-frame">
          <iframe
            key={activeVideo.youtubeId}
            src={embedUrl}
            title={activeVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        <div className="video-switcher" role="tablist" aria-label="Switch video clip">
          {videos.map((clip) => (
            <button
              type="button"
              role="tab"
              aria-selected={clip.id === activeVideo.id}
              key={clip.id}
              className={`switch-tab ${clip.id === activeVideo.id ? 'is-active' : ''}`}
              onClick={() => onSelect(clip.id)}
            >
              <span>{clip.project}</span>
              <small>{clip.kind}</small>
            </button>
          ))}
        </div>

        <div className="video-footer">
          <p>{activeVideo.caption}</p>
          <div className="video-ext-links">
            <Ext href={watchUrl}>Watch on YouTube ↗</Ext>
            <Ext href={links.starPravahYouTube}>Star Pravah Channel ↗</Ext>
          </div>
        </div>
      </div>
    </div>
  )
}
