import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { RouteCurtain } from '../components/RouteCurtain'
import { getMotionSetting } from './motionStore'
import { faviconForRoute } from '../lib/companyMarks'
import { parsePath } from '../lib/route'
import { PAGE_META, pageUrl } from '../pageMeta'
import { RouterContext, type RouterApi } from './routerContext'
import { useSmoothScroll } from './smoothScrollContext'

const COVER_MS = 230
const REVEAL_MS = 280
const STAGGER_MS = 30

function sweep(bars: Element[], from: string, to: string, origin: string, duration: number): Promise<unknown> {
  return Promise.all(
    bars.map(
      (bar, index) =>
        bar.animate(
          [
            { transform: from, transformOrigin: origin },
            { transform: to, transformOrigin: origin },
          ],
          { duration, delay: index * STAGGER_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' },
        ).finished,
    ),
  )
}

function currentAddress(): string {
  return window.location.pathname + window.location.search
}

function savedScroll(): number {
  const state: unknown = window.history.state
  return typeof state === 'object' && state !== null && 'top' in state && typeof state.top === 'number' ? state.top : 0
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const scroll = useSmoothScroll()
  const [address, setAddress] = useState(currentAddress)
  const shownRef = useRef(address)
  const route = parsePath(address.replace(/\?.*$/, ''))
  const curtainRef = useRef<HTMLDivElement>(null)
  const movingRef = useRef(false)

  useEffect(() => {
    const { title, description } = PAGE_META[route]
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', pageUrl(route))
    const icon = document.querySelector<HTMLLinkElement>("link[rel='icon']")
    if (icon) {
      const favicon = faviconForRoute(route, import.meta.env.BASE_URL)
      icon.type = favicon.type
      icon.href = favicon.href
    }
  }, [route])

  const show = useCallback(async function show(): Promise<void> {
    if (movingRef.current) return
    if (currentAddress() === shownRef.current) {
      scroll.jumpTo(savedScroll())
      return
    }

    const commit = () => {
      shownRef.current = currentAddress()
      flushSync(() => setAddress(shownRef.current))
      const anchor = window.location.hash.length > 1 ? document.getElementById(window.location.hash.slice(1)) : null
      scroll.jumpTo(anchor ? anchor.getBoundingClientRect().top + window.scrollY : savedScroll())
      document.getElementById('main')?.focus({ preventScroll: true })
    }

    const curtain = curtainRef.current
    if (!curtain || getMotionSetting() === 'reduced') {
      commit()
      return
    }

    movingRef.current = true
    const bars = Array.from(curtain.children)
    curtain.style.visibility = 'visible'
    try {
      await sweep(bars, 'scaleY(0)', 'scaleY(1)', '50% 100%', COVER_MS)
      commit()
      await sweep(bars, 'scaleY(1)', 'scaleY(0)', '50% 0%', REVEAL_MS)
    } finally {
      curtain.style.visibility = ''
      movingRef.current = false
    }
    // Someone may have pressed Back while the curtain was moving.
    if (currentAddress() !== shownRef.current) void show()
  }, [scroll])

  useEffect(() => {
    const onPopState = () => void show()
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [show])

  // Someone may arrive on a link to one section, such as /web/#pricing.
  useEffect(() => {
    if (window.location.hash.length > 1) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [])

  const navigate = useCallback(
    (href: string) => {
      const target = new URL(href, window.location.href)
      const targetAddress = target.pathname + target.search
      if (targetAddress === currentAddress()) {
        const anchor = target.hash.length > 1 ? document.getElementById(target.hash.slice(1)) : null
        scroll.scrollTo(anchor ?? 0)
        anchor?.focus({ preventScroll: true })
        return
      }
      const state: unknown = window.history.state
      window.history.replaceState({ ...(typeof state === 'object' ? state : null), top: window.scrollY }, '')
      window.history.pushState({ top: 0 }, '', targetAddress + target.hash)
      void show()
    },
    [scroll, show],
  )

  const api = useMemo<RouterApi>(() => ({ route, address, navigate }), [route, address, navigate])

  return (
    <RouterContext.Provider value={api}>
      {children}
      <RouteCurtain ref={curtainRef} />
    </RouterContext.Provider>
  )
}
