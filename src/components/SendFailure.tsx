import { useState } from 'react'
import { EMAILS } from '../content'
import { enquiryAsText, type WebEnquiryDraft } from '../lib/webEnquiry'

/** Shown when an enquiry can't be confirmed, with ways to send it by email instead. */
export function SendFailure({ draft }: { draft: WebEnquiryDraft }) {
  const [copied, setCopied] = useState(false)
  const text = enquiryAsText(draft)
  const mailto = `mailto:${EMAILS.form}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(text)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // Copying is blocked here. The email button beside this one still works.
    }
  }

  return (
    <div className="enquiry__failure" role="alert">
      <strong>We couldn’t confirm that sent.</strong>
      <p>Your answers are still here. Try again, or copy them and email us.</p>
      <p>
        <a href={`mailto:${EMAILS.form}`} className="text-link">
          {EMAILS.form}
        </a>
      </p>
      <div className="actions">
        <a className="btn btn--solid" href={mailto}>
          Email it instead
        </a>
        <button type="button" className="btn btn--ghost" onClick={() => void copy()}>
          {copied ? 'Copied' : 'Copy my answers'}
        </button>
      </div>
    </div>
  )
}
