import type { ReactNode } from 'react'
import './Banner.css'

export interface BannerItem {
  text: string
  icon: ReactNode
}

interface BannerProps {
  items: readonly BannerItem[]
  variant?: 'lined' | 'navy' | 'outline'
}

const REPEATS_PER_HALF = 3

/** A looping strip of names. Decoration only: everything in it is also written on the page, so it is not read out. */
export function Banner({ items, variant = 'lined' }: BannerProps) {
  const half = Array.from({ length: REPEATS_PER_HALF }, (_, repeat) =>
    items.map((item) => (
      <span key={`${repeat}-${item.text}`} className="banner__item">
        {item.icon}
        {item.text}
      </span>
    )),
  )
  return (
    <div className={`banner banner--${variant}`} aria-hidden="true">
      <div className="banner__track">
        <div className="banner__half">{half}</div>
        <div className="banner__half">{half}</div>
      </div>
    </div>
  )
}
