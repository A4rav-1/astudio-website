import type { ReactNode } from 'react'
import { EMAILS } from '../content'

const SECTIONS: readonly { title: string; body: ReactNode }[] = [
  {
    title: 'What we collect',
    body: 'When you send the enquiry form we collect your name, email and the kind of site you want. Your business name, phone, current website, timeline, notes and the choices you make about how the site looks are optional.',
  },
  { title: 'Why we collect it', body: 'To read your enquiry and reply to you. We don’t sell it or use it for advertising.' },
  {
    title: 'Where it’s kept',
    body: 'Enquiries are stored with Supabase, our database provider. We use Resend to email enquiries to our inbox. The website is hosted on GitHub Pages, and its fonts load from Google Fonts.',
  },
  {
    title: 'On your device',
    body: 'If you start the form, your draft stays in that browser tab until you send it or close the tab. If you pause or play the moving backgrounds, your browser remembers that choice. If the site has to reload itself after an update, it notes the time until you close the tab.',
  },
  {
    title: 'Your choices',
    body: (
      <>
        Email <a href={`mailto:${EMAILS.general}`}>{EMAILS.general}</a> to see, correct or delete what you’ve sent.
      </>
    ),
  },
]

export function PrivacyPage() {
  return (
    <section className="privacy">
      <div className="wrap">
        <h1 className="privacy__title">Privacy</h1>
        <p className="lead privacy__lead">What happens to the details you send us, in plain words.</p>
        {SECTIONS.map((section) => (
          <div key={section.title} className="privacy__row">
            <h2>{section.title}</h2>
            <p>{section.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
