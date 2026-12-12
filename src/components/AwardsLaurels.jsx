import Ext from './Ext'
import { awards } from '../data'

function LaurelWreath({ year }) {
  return (
    <div className="laurel-emblem" aria-hidden="true">
      <svg
        className="laurel-svg"
        viewBox="0 0 120 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left branch */}
        <path
          d="M54 87C33 80 18 61 18 39C18 27 23 16 31 9"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M40 82C33 83 27 79 26 73C33 73 39 76 40 82Z" fill="currentColor" />
        <path d="M29 70C22 70 17 65 18 59C24 60 29 64 29 70Z" fill="currentColor" />
        <path d="M22 55C15 54 11 48 13 42C19 44 23 49 22 55Z" fill="currentColor" />
        <path d="M20 40C13 38 11 31 14 26C19 29 22 34 20 40Z" fill="currentColor" />
        <path d="M24 25C18 22 18 15 22 11C26 15 27 20 24 25Z" fill="currentColor" />
        <path d="M36 74C41 69 42 62 37 58C33 63 32 69 36 74Z" fill="currentColor" opacity="0.85" />
        <path d="M28 59C34 55 36 48 32 43C27 48 25 54 28 59Z" fill="currentColor" opacity="0.85" />
        <path d="M26 42C32 39 35 32 32 27C26 31 24 37 26 42Z" fill="currentColor" opacity="0.85" />

        {/* Right branch */}
        <path
          d="M66 87C87 80 102 61 102 39C102 27 97 16 89 9"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M80 82C87 83 93 79 94 73C87 73 81 76 80 82Z" fill="currentColor" />
        <path d="M91 70C98 70 103 65 102 59C96 60 91 64 91 70Z" fill="currentColor" />
        <path d="M98 55C105 54 109 48 107 42C101 44 97 49 98 55Z" fill="currentColor" />
        <path d="M100 40C107 38 109 31 106 26C101 29 98 34 100 40Z" fill="currentColor" />
        <path d="M96 25C102 22 102 15 98 11C94 15 93 20 96 25Z" fill="currentColor" />
        <path d="M84 74C79 69 78 62 83 58C87 63 88 69 84 74Z" fill="currentColor" opacity="0.85" />
        <path d="M92 59C86 55 84 48 88 43C93 48 95 54 92 59Z" fill="currentColor" opacity="0.85" />
        <path d="M94 42C88 39 85 32 88 27C94 31 96 37 94 42Z" fill="currentColor" opacity="0.85" />

        {/* Top star accent */}
        <path
          d="M60 11L62.2 16.5L68 17L63.5 20.8L64.9 26.5L60 23.4L55.1 26.5L56.5 20.8L52 17L57.8 16.5L60 11Z"
          fill="currentColor"
          opacity="0.9"
        />
      </svg>
      <span className="laurel-year">{year}</span>
    </div>
  )
}

export default function AwardsLaurels({ heading = 'Honours & recognition', compact = false }) {
  return (
    <div className={`laurels-grid ${compact ? 'laurels-compact' : ''}`} aria-label={heading}>
      {awards.map((item) => (
        <article className="laurel-card" key={item.id} data-reveal>
          <LaurelWreath year={item.year} />
          <div className="laurel-body">
            <p className="laurel-kicker">
              {item.award} · {item.year}
            </p>
            <h3>{item.category}</h3>
            <p className="laurel-mr" lang="mr">
              {item.categoryMr}
            </p>
            <p className="laurel-work">
              <em>{item.work}</em> ({item.role})
            </p>
            <p className="laurel-meta">
              <span>{item.venue}</span>
              {' · '}
              <Ext href={item.href}>{item.sourceLabel} ↗</Ext>
            </p>
          </div>
        </article>
      ))}
    </div>
  )
}
