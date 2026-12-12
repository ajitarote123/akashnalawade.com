import Ext from './Ext'
import { site } from '../data'
import { useSiteModals } from './SiteModalContext'

export default function ContactBand({ id = 'contact', compact = false }) {
  const { openBooking } = useSiteModals()

  return (
    <section className={`contact-band ${compact ? 'is-compact' : ''}`} id={id} data-reveal>
      <p className="kicker">Appearances</p>
      <h2>Enquiries</h2>
      <p lang="mr">कार्यक्रम आणि सहकार्यासाठी पत्र.</p>
      <p>
        For public appearances, brand campaigns, and casting, write to{' '}
        <a href={site.emailHref}>{site.email}</a> or compose a structured
        enquiry directly.
      </p>
      <div className="actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openBooking('appearance')}
        >
          Direct Enquiry
        </button>
        <a className="btn btn-ghost" href={site.emailHref}>
          Email
        </a>
        <Ext className="btn btn-ghost" href={site.instagram}>
          Instagram
        </Ext>
      </div>
    </section>
  )
}
