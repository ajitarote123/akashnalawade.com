import AwardsLaurels from '../components/AwardsLaurels'
import Ext from '../components/Ext'
import MediaKitBand from '../components/MediaKitBand'
import VideoShowreel from '../components/VideoShowreel'
import { faqs, links, mediaKit, site, works } from '../data'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="kicker">
            <Ext href={links.starPravah}>Star Pravah</Ext>
            {' · '}
            Theatre
            {' · '}
            <Ext href={links.pune}>Pune</Ext>
          </p>
          <h1 lang="mr">आकाश नलावडे</h1>
          <p className="english-name">Akash Nalawade</p>
          <p className="lede lede-mr" lang="mr">
            मराठी दूरचित्रवाणी व चित्रपट अभिनेता. स्टार प्रवाहाच्या ‘सहकुटुंब
            सहपरिवार’मध्ये पश्या म्हणून घराघरात पोहोचले; नंतर ‘साधी
            माणसं’मध्ये सत्या ही मुख्य भूमिका साकारली. पुण्यात नाट्यशिक्षण
            घेतलेला कलाकार.
          </p>
          <p className="lede">
            Marathi television and film actor known to households as Pashya in{' '}
            <Ext href={links.sahkutumb}>Sahkutumb Sahaparivar</Ext>, and later
            as Satya, the lead of{' '}
            <Ext href={links.sadhiManasa}>Sadhi Manasa</Ext>. A Pune-trained
            theatre actor who moved from a supporting part to the lead
            of a daily.
          </p>
          <div className="actions">
            <a className="btn btn-primary" href="/work/">
              View work
            </a>
            <a className="btn btn-ghost" href="/about/">
              About Akash
            </a>
            <a
              className="btn btn-ghost"
              href={mediaKit.href}
              download={mediaKit.filename}
            >
              Media Kit (PDF)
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
              <dt>Home</dt>
              <dd>
                <Ext href={links.pune}>Pune</Ext>
              </dd>
            </div>
          </dl>
        </div>
        <div className="portrait">
          <img
            src={site.images.hero}
            alt={site.images.heroAlt}
            width="1200"
            height="1500"
            fetchPriority="high"
          />
          <p className="portrait-caption">Actor · पश्या · सत्या</p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>On screen</h2>
          <p>
            Two{' '}
            <Ext href={links.starPravah}>Star Pravah</Ext> serials that
            defined his public image, alongside Marathi cinema.
          </p>
        </div>
        <div className="cards">
          {works.map((show, index) => (
            <a
              className={`card ${index === 0 ? 'featured' : 'lead'}`}
              href={`/work/#${show.slug}`}
              key={show.slug}
            >
              <div className="card-media">
                <img
                  src={show.image}
                  alt={show.imageAlt}
                  width="1200"
                  height="900"
                  loading="lazy"
                />
              </div>
              <p className="meta">
                {show.channel} · {show.years.split('–')[0].trim()}
              </p>
              <h3 lang="mr">{show.titleMr}</h3>
              <p className="role">{show.role}</p>
              <p>{show.summary}</p>
              <span className="more">Read credits →</span>
            </a>
          ))}
        </div>
        <p className="cards-subnote">
          Also on the big screen in the Marathi social drama{' '}
          <a href="/work/#rivanawayali">
            <em>Rivanawayali</em> (रिवणावायली) →
          </a>
        </p>
      </section>

      <VideoShowreel />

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

      <section className="quote-band">
        <blockquote>
          “Pashya received a lot of love. That role took me into people’s
          homes. I hope Satya finds the same love.”
        </blockquote>
        <cite>Akash Nalawade, on taking the lead in Sadhi Manasa</cite>
      </section>

      <MediaKitBand />

      <section className="section faq-section" id="faq">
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
