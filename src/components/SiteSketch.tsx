import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { pickedFeatures, type Feature, type WebEnquiryDraft } from '../lib/webEnquiry'
import './SiteSketch.css'

const times = (count: number, render: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => render(index))
const lines = (count: number) => times(count, (index) => <i key={index} className="sk-line" />)

function webAddress(company: string): string {
  const slug = company.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '')
  return `${slug.slice(0, 26) || 'yourbusiness'}.com.au`
}

function Products({ custom }: { custom: boolean }) {
  return (
    <>
      {custom && <div className="sk-swatches">{times(5, (index) => <i key={index} />)}</div>}
      <div className="sk-products">
        {times(4, (index) => (
          <div key={index} className="sk-product">
            <i className={`sk-photo sk-photo--${index}`} />
            <i className="sk-line" />
            <b>Add</b>
          </div>
        ))}
      </div>
    </>
  )
}

function Playground() {
  return (
    <div className="sk-play">
      {times(5, (index) => (
        <i key={index} />
      ))}
    </div>
  )
}

/** What sits under the heading depends on the kind of site. */
function Middle({ type }: { type: string }) {
  switch (type) {
    case 'online_store':
      return <Products custom={false} />
    case 'custom_store':
      return <Products custom />
    case 'interactive_site':
      return <Playground />
    case 'landing_page':
      return <i className="sk-photo sk-photo--wide" />
    default:
      return (
        <div className="sk-services">
          {times(3, (index) => (
            <div key={index}>
              <i className="sk-dot" />
              {lines(2)}
            </div>
          ))}
        </div>
      )
  }
}

const FEATURE_BLOCKS: Record<Feature, { title: string; body: ReactNode }> = {
  photos: { title: 'Gallery', body: <div className="sk-gallery">{times(4, (index) => <i key={index} className={`sk-photo sk-photo--${index}`} />)}</div> },
  reviews: {
    title: 'Reviews',
    body: (
      <div className="sk-services">
        {times(3, (index) => (
          <div key={index}>
            <span className="sk-stars">★★★★★</span>
            {lines(2)}
          </div>
        ))}
      </div>
    ),
  },
  bookings: { title: 'Book a time', body: <div className="sk-calendar">{times(14, (index) => <i key={index} className={index === 9 ? 'is-picked' : undefined} />)}</div> },
  prices: {
    title: 'Prices',
    body: (
      <div className="sk-prices">
        {times(3, (index) => (
          <div key={index}>
            <i className="sk-line" />
            <b>$</b>
          </div>
        ))}
      </div>
    ),
  },
  form: {
    title: 'Get in touch',
    body: (
      <div className="sk-form">
        <i />
        <i />
        <b>Send</b>
      </div>
    ),
  },
  map: {
    title: 'Find us',
    body: (
      <div className="sk-map">
        <i className="sk-pin" />
      </div>
    ),
  },
}

interface SiteSketchProps {
  draft: WebEnquiryDraft
  /** How far through the form someone is, 0 to 1. A redesign wipes the old site away as it grows. */
  progress: number
  /** Which part of the little page to show. */
  view: 'top' | 'middle' | 'newest' | 'tour'
}

/** A small made-up website that takes shape as the form is answered. */
export function SiteSketch({ draft, progress, view }: SiteSketchProps) {
  const windowRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const features = pickedFeatures(draft)
  const newest = features.at(-1)
  const { projectType: type, look } = draft
  const name = draft.company.trim()

  useLayoutEffect(() => {
    const frame = windowRef.current
    const page = pageRef.current
    if (!frame || !page) return
    const place = () => {
      const furthest = Math.max(0, page.offsetHeight - frame.clientHeight)
      const shown = view === 'middle' ? 'middle' : view === 'newest' ? newest : undefined
      const block = shown ? page.querySelector<HTMLElement>(`[data-block='${shown}']`) : null
      // Far enough down to bring the block to the middle, or its end into view if that is less of a jump.
      const reach = block ? block.offsetTop + (view === 'middle' ? block.offsetHeight + 16 - frame.clientHeight : (block.offsetHeight - frame.clientHeight) / 2) : 0
      const top = view === 'tour' ? furthest : Math.min(furthest, Math.max(0, reach))
      page.style.transform = `translateY(${-top}px)`
    }
    place()
    const watcher = new ResizeObserver(place)
    watcher.observe(frame)
    watcher.observe(page)
    return () => watcher.disconnect()
  }, [view, newest, type, draft.features])

  return (
    <div className="sketch" data-look={look || 'plan'} data-view={view} aria-hidden="true">
      <div className="preview__bar">
        <i />
        <i />
        <i />
        <span>{webAddress(name)}</span>
      </div>
      <div ref={windowRef} className="sketch__window">
        <div ref={pageRef} className={`sketch__page sketch__page--${type || 'empty'}`}>
          <div className="sk-nav">
            <strong>{name || 'Your business'}</strong>
            <span className="sk-links">{lines(3)}</span>
          </div>
          <div className="sk-opening">
            <strong className="sk-title">{name || 'Your name here'}</strong>
            {lines(2)}
            <b>{type.endsWith('store') ? 'Shop now' : 'Get started'}</b>
          </div>
          <div data-block="middle" className="sk-middle">
            <Middle type={type} />
          </div>
          {features.map((feature) => (
            <div key={feature} data-block={feature} className="sk-block">
              <strong>{FEATURE_BLOCKS[feature].title}</strong>
              {FEATURE_BLOCKS[feature].body}
            </div>
          ))}
          <div className="sk-foot">{lines(2)}</div>
        </div>
        {type === 'redesign' && (
          <div className="sk-old" style={{ clipPath: `inset(0 ${Math.round(48 + progress * 52)}% 0 0)` }}>
            <strong>Welcome to {name || 'our website'}!!</strong>
            <u>Home</u> | <u>About</u> | <u>Links</u>
            <p>Best viewed on a computer.</p>
          </div>
        )}
      </div>
    </div>
  )
}
