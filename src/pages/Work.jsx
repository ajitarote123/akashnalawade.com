import ContactBand from '../components/ContactBand'
import Ext from '../components/Ext'
import MediaKitBand from '../components/MediaKitBand'
import { useSiteModals } from '../components/SiteModalContext'
import {
  adFilms,
  earlyTv,
  films,
  independentFilms,
  links,
  site,
  theatrePlays,
  works,
} from '../data'
import { assetUrl } from '../version'

export default function Work() {
  const { openVideo, openBooking } = useSiteModals()
  return (
    <>
      <section className="page-hero">
        <p className="kicker">Filmography</p>
        <h1>Selected work</h1>
        <p className="lede lede-mr" lang="mr">
          दूरचित्रवाणीवर पदार्पण पश्या म्हणून; नंतर सत्या ही मुख्य भूमिका.
          चित्रपटामध्ये ‘रिवणावायली’. तसेच विविध जाहिराती, मराठी व जागतिक
          रंगभूमीवरील नाटके आणि स्वतंत्र लघुपट.
        </p>
        <p className="lede">
          Television breakthrough as Pashya, lead role as Satya, theatrical
          feature <em>Rivanawayali</em>, television and web ad films, and Marathi
          stage productions. Full listing also on{' '}
          <Ext href={site.imdb}>IMDb</Ext>.
        </p>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        {works.map((show) => (
          <article className="work-block" key={show.slug} id={show.slug} data-reveal>
            <div className="poster">
              <img
                src={assetUrl(show.image)}
                alt={show.imageAlt}
                width="1200"
                height="1500"
                loading="lazy"
              />
              <div className="poster-label">
                <span>
                  <Ext href={show.channelHref}>{show.channel}</Ext>
                  {' · '}
                  {show.status}
                </span>
                <strong lang="mr">{show.titleMr}</strong>
              </div>
            </div>
            <div className="work-copy">
              <p className="kicker">
                <Ext href={show.href}>{show.title}</Ext>
              </p>
              <h2 lang="mr">{show.roleMr}</h2>
              <p className="role">{show.role}</p>
              <p>{show.summary}</p>
              <ul className="chips">
                {show.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <ul className="detail-list">
                <li>
                  <strong>Years</strong>
                  <span>{show.years}</span>
                </li>
                <li>
                  <strong>Run</strong>
                  <span>{show.episodes}</span>
                </li>
                <li>
                  <strong>Banner</strong>
                  <span>{show.production}</span>
                </li>
                <li>
                  <strong>Ensemble</strong>
                  <span>{show.costars}</span>
                </li>
              </ul>
              <p className="note">{show.note}</p>
              {show.videoId && (
                <div className="work-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-watch"
                    onClick={() => openVideo(show.videoId)}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                    </svg>
                    Watch promo / highlight
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}

        {films.map((film) => (
          <article className="work-block" key={film.slug} id={film.slug} data-reveal>
            <div className="poster">
              <img
                src={assetUrl(film.image)}
                alt={film.imageAlt}
                width="1200"
                height="1500"
                loading="lazy"
              />
              <div className="poster-label">
                <span>
                  Feature film · {film.releaseDate.split(' ').slice(-1)[0]}
                </span>
                <strong lang="mr">{film.titleMr}</strong>
              </div>
            </div>
            <div className="work-copy">
              <p className="kicker">
                {film.href ? (
                  <Ext href={film.href}>{film.title}</Ext>
                ) : (
                  film.title
                )}
              </p>
              <h2 lang="mr">{film.roleMr}</h2>
              <p className="role">{film.role}</p>
              <p>{film.summary}</p>
              <ul className="chips">
                {film.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <ul className="detail-list">
                <li>
                  <strong>Released</strong>
                  <span>{film.releaseDate}</span>
                </li>
                <li>
                  <strong>Director</strong>
                  <span>{film.director}</span>
                </li>
                <li>
                  <strong>Banner</strong>
                  <span>{film.production}</span>
                </li>
                <li>
                  <strong>Ensemble</strong>
                  <span>{film.costars}</span>
                </li>
              </ul>
              <p className="note">{film.note}</p>
              {film.videoId && (
                <div className="work-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-watch"
                    onClick={() => openVideo(film.videoId)}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                    </svg>
                    Watch official trailer
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}

        <section className="ad-films-section" id="ad-films" data-reveal>
          <div className="section-head">
            <div>
              <p className="kicker">Commercials &amp; Brand Campaigns</p>
              <h2>Ad films</h2>
              <p className="ad-films-mr" lang="mr">
                जाहिरात चित्रपट व ब्रँड मोहिमा
              </p>
            </div>
            <p>
              Broadcast television commercials (TVC) and digital brand films.
              Available for commercial campaigns and product associations.
            </p>
          </div>
          <div className="ad-grid">
            {adFilms.map((ad) => (
              <article className="ad-card" key={ad.slug}>
                <p className="ad-format">{ad.format}</p>
                <h3>{ad.brand}</h3>
                <p className="ad-category">{ad.category}</p>
                <p className="ad-note">{ad.note}</p>
              </article>
            ))}
          </div>
          <div className="ad-films-cta">
            <p>
              Planning a television commercial, digital brand spot, or campaign
              endorsement?
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openBooking('brand')}
            >
              Brand Association Enquiry
            </button>
          </div>
        </section>

        <article className="work-block" id="theatre" data-reveal>
          <div className="poster">
            <img
              src={assetUrl('/images/akash-temple.jpg')}
              alt="Akash Nalawade at a temple doorway"
              width="1200"
              height="1600"
              loading="lazy"
            />
            <div className="poster-label">
              <span>Stage · Early TV · FTII</span>
              <strong lang="mr">नाट्य</strong>
            </div>
          </div>
          <div className="work-copy">
            <p className="kicker">Stage &amp; Early Credits</p>
            <h2>Theatre, early TV, and independent films</h2>
            <p className="role">
              <Ext href={links.lalitKala}>Lalit Kala Kendra (Gurukul), SPPU</Ext>
            </p>
            <p>
              Akash holds a theatre degree (Natyashastra) from Savitribai Phule
              Pune University, working across acting, writing, Marathi lyric
              writing, and stage direction. Listed on his{' '}
              <Ext href={links.lalitKalaAlumniPost}>
                Lalit Kala Kendra alumni dossier
              </Ext>
              :
            </p>
            <p className="sub-label">Selected stage plays</p>
            <ul className="chips">
              {theatrePlays.map((play) => (
                <li key={play}>{play}</li>
              ))}
            </ul>
            <ul className="detail-list">
              {earlyTv.map((tv) => (
                <li key={tv.title}>
                  <strong>Early TV</strong>
                  <span>
                    {tv.title} ({tv.channel})
                  </span>
                </li>
              ))}
              {independentFilms.map((ind) => (
                <li key={ind.title}>
                  <strong>Short / FTII</strong>
                  <span>
                    {ind.href ? (
                      <Ext href={ind.href}>{ind.title}</Ext>
                    ) : (
                      ind.title
                    )}{' '}
                    — {ind.banner}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      <div className="work-bottom-grid">
        <MediaKitBand compact />
        <ContactBand compact />
      </div>
    </>
  )
}
