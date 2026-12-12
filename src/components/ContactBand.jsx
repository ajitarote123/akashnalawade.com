import Ext from './Ext'
import { mediaKit, site } from '../data'
import { useSiteModals } from './SiteModalContext'

export default function ContactBand({ id = 'contact' }) {
  const { openBooking } = useSiteModals()

  return (
    <section className="contact-band" id={id}>
      <p className="kicker">Appearances</p>
      <h2>Enquiries</h2>
      <p lang="mr">कार्यक्रम आणि सहकार्यासाठी पत्र.</p>
      <p>
        For public appearances and brand associations, write to{' '}
        <a href={site.emailHref}>{site.email}</a> or compose a structured
        enquiry directly.
      </p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={openBooking}>
          Direct Enquiry
        </button>
        <a className="btn btn-ghost" href={site.emailHref}>
          Email
        </a>
        <Ext className="btn btn-ghost" href={site.instagram}>
          Instagram
        </Ext>
        <a
          className="btn btn-ghost"
          href={mediaKit.href}
          download={mediaKit.filename}
        >
          Media Kit (PDF)
        </a>
      </div>
    </section>
  )
}
