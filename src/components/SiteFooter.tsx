import { COPYRIGHT, EMAILS, NAV_CTA, NAV_LINKS } from '../content'
import { ROUTE_PATHS, type RouteId } from '../lib/route'
import { Link } from './Link'

const INVITES: Partial<Record<RouteId, string>> = {
  hub: 'A Web Company is taking on new websites now.',
  about: 'A Web Company is taking on new websites now.',
  web: 'Pick a starting price, then sketch your site with us.',
}

export function SiteFooter({ route }: { route: RouteId }) {
  const invite = INVITES[route]
  // The coming-later companies have nothing to enquire about yet.
  const showEmail = route !== 'drone' && route !== 'exam'
  const email = route === 'web' ? EMAILS.sales : EMAILS.general

  return (
    <footer className={`footer${invite ? ' footer--invite' : ''}`}>
      {invite && (
        <div className="wrap footer__invite">
          <div className="stack">
            <h2 className="title">
              Have something
              <br />
              worth <em>building?</em>
            </h2>
            <p className="soft footer__line">{invite}</p>
          </div>
          <Link href={NAV_CTA.href} className="btn btn--gold btn--big">
            {NAV_CTA.label}
          </Link>
        </div>
      )}
      <div className="wrap">
        <div className="footer__bar">
          <span>{COPYRIGHT}</span>
          <nav aria-label="Footer">
            {[...NAV_LINKS, { label: 'Privacy', href: ROUTE_PATHS.privacy }].map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          {showEmail && (
            <a className="footer__email" href={`mailto:${email}`}>
              {email}
            </a>
          )}
        </div>
      </div>
    </footer>
  )
}
