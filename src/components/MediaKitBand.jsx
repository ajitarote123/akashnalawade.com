import { mediaKit } from '../data'
import { assetUrl } from '../version'

export default function MediaKitBand({ id = 'media-kit', compact = false }) {
  return (
    <section className={`media-kit-band ${compact ? 'is-compact' : ''}`} id={id} data-reveal>
      <div className="media-kit-copy">
        <p className="kicker">Press & casting</p>
        <h2>{mediaKit.title}</h2>
        <p className="media-kit-mr" lang="mr">
          {mediaKit.titleMr}
        </p>
        <p className="media-kit-desc">
          A printable two-page A4 dossier for casting directors, production houses,
          and journalists — pairing verified biography and filmography with
          approved portraits.
        </p>
        <ul className="media-kit-list">
          {mediaKit.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="media-kit-card">
        <div className="kit-badge">
          <span className="kit-format">{mediaKit.format}</span>
          <span className="kit-updated">Updated {mediaKit.updated}</span>
        </div>
        <p className="kit-sheet-title">Akash Nalawade — Dossier</p>
        <p className="kit-sheet-sub">Bio · Awards · Credits · Portraits</p>
        <div className="kit-actions">
          <a
            className="btn btn-primary"
            href={assetUrl(mediaKit.href)}
            download={mediaKit.filename}
          >
            Download PDF
          </a>
          <a
            className="btn btn-ghost"
            href={assetUrl(mediaKit.href)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Preview
          </a>
        </div>
      </div>
    </section>
  )
}
