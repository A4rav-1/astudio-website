import { useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { NAV_CTA, NAV_LINKS } from '../content'
import { ROUTE_PATHS } from '../lib/route'
import { useRouter } from '../providers/routerContext'
import { BrandMark } from './BrandMark'
import { ComingLater } from './ComingLater'
import { Link } from './Link'

export function SiteHeader() {
  const { address } = useRouter()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return
    setOpen(false)
    buttonRef.current?.focus()
  }
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }
  const current = (href: string) => (address.startsWith(href) ? 'page' : undefined)

  return (
    <header className="header" onKeyDown={onKeyDown} onBlur={onBlur}>
      <div className="wrap">
        <div className="header__bar">
          <Link href={ROUTE_PATHS.hub} className="header__brand">
            <BrandMark className="header__mark" />
            A Studios
          </Link>
          <nav className="header__links" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                {link.label}
                {link.comingLater && <ComingLater className="pill--small" />}
              </Link>
            ))}
          </nav>
          <Link href={NAV_CTA.href} className="btn btn--solid header__cta">
            {NAV_CTA.label}
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="header__burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d={open ? 'M4 4 L16 16 M16 4 L4 16' : 'M3 6 H17 M3 14 H17'} />
            </svg>
          </button>
        </div>
        {open && (
          <nav id="menu" className="menu" aria-label="Menu" data-lenis-prevent>
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="menu__link" aria-current={current(link.href)} onClick={() => setOpen(false)}>
                {link.label}
                {link.comingLater && <ComingLater />}
              </Link>
            ))}
            <Link href={NAV_CTA.href} className="btn btn--gold menu__cta" onClick={() => setOpen(false)}>
              {NAV_CTA.label}
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}
