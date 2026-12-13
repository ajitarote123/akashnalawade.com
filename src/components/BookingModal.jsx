import { useEffect, useState } from 'react'
import Ext from './Ext'
import { booking, mediaKit, site } from '../data'
import { assetUrl } from '../version'

export default function BookingModal({ isOpen, initialType = 'appearance', onClose }) {
  const [selectedType, setSelectedType] = useState(initialType || booking.inquiryTypes[0].id)
  const [senderName, setSenderName] = useState('')
  const [eventDetails, setEventDetails] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isOpen && initialType) {
      setSelectedType(initialType)
    }
  }, [isOpen, initialType])

  useEffect(() => {
    if (!isOpen) return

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
  }, [isOpen, onClose])

  if (!isOpen) return null

  const activeType =
    booking.inquiryTypes.find((t) => t.id === selectedType) || booking.inquiryTypes[0]

  const lines = [
    `Hello Akash Nalawade Management Team,`,
    '',
    `Enquiry Type: ${activeType.label}`,
    senderName.trim() ? `From: ${senderName.trim()}` : null,
    eventDetails.trim() ? `Details / Dates / City: ${eventDetails.trim()}` : null,
    '',
    'Kindly share availability and next steps. Thank you.',
  ].filter((line) => line !== null)

  const messageBody = lines.join('\n')
  const hasWhatsapp = Boolean(booking.whatsappNumber && booking.whatsappNumber.trim())
  const whatsappUrl = hasWhatsapp
    ? `https://wa.me/${booking.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(messageBody)}`
    : ''
  const mailtoUrl = `mailto:${booking.email}?subject=${encodeURIComponent(activeType.subject)}&body=${encodeURIComponent(messageBody)}`

  const handleCopy = async () => {
    const payload = `To: ${booking.email}\nSubject: ${activeType.subject}\n\n${messageBody}`
    try {
      await navigator.clipboard.writeText(payload)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Official Appearances and Enquiries"
      onClick={onClose}
    >
      <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="kicker">Official representation</p>
            <h2>Appearances &amp; enquiries</h2>
            <p className="booking-mr" lang="mr">
              कार्यक्रम, ब्रँड व कास्टिंग संदर्भात थेट संपर्क
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close enquiries dialog"
          >
            ✕
          </button>
        </div>

        <div className="booking-body">
          <div className="booking-field">
            <span className="booking-label">Nature of enquiry</span>
            <div className="booking-chips" role="group" aria-label="Enquiry type">
              {booking.inquiryTypes.map((type) => (
                <button
                  type="button"
                  key={type.id}
                  className={`booking-chip ${selectedType === type.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedType(type.id)}
                  aria-pressed={selectedType === type.id}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="booking-inputs">
            <label className="booking-input-group">
              <span>Your name or organization (optional)</span>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g., Production House / Event Committee"
              />
            </label>
            <label className="booking-input-group">
              <span>Date, city &amp; brief (optional)</span>
              <input
                type="text"
                value={eventDetails}
                onChange={(e) => setEventDetails(e.target.value)}
                placeholder="e.g., Pune · March 2027 · Guest appearance"
              />
            </label>
          </div>

          <div className="booking-actions">
            {hasWhatsapp ? (
              <Ext className="btn btn-whatsapp" href={whatsappUrl}>
                Chat on WhatsApp Business
              </Ext>
            ) : (
              <a className="btn btn-primary" href={mailtoUrl}>
                Send Official Email
              </a>
            )}

            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleCopy}
            >
              {copied ? 'Copied Details ✓' : 'Copy Enquiry & Email'}
            </button>

            <Ext className="btn btn-ghost" href={site.instagram}>
              Instagram DM
            </Ext>
          </div>

          <div className="booking-channels">
            <p>
              <strong>Official email:</strong>{' '}
              <a href={site.emailHref}>{booking.email}</a>
            </p>
            <p>
              <strong>Verified Instagram:</strong>{' '}
              <Ext href={site.instagram}>{booking.instagramHandle}</Ext>
            </p>
            <p>
              <strong>Casting sheet:</strong>{' '}
              <a href={assetUrl(mediaKit.href)} download={mediaKit.filename}>
                Download PR &amp; Casting Media Kit (PDF) ↓
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
