import Lenis from 'lenis'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { REDUCED_MOTION_QUERY, useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { SmoothScrollContext, type SmoothScrollApi } from './smoothScrollContext'

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  // Scroll inertia is the part most likely to cause discomfort, so the device setting always wins here.
  const deviceReduces = useMediaQuery(REDUCED_MOTION_QUERY)
  const nativeScroll = reducedMotion || deviceReduces
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (nativeScroll) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12 })
    lenisRef.current = lenis
    return () => {
      lenis.destroy()
      lenisRef.current = null
    }
  }, [nativeScroll])

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollTo(target) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { duration: 0.9 })
          return
        }
        const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top })
      },
      jumpTo(top) {
        // The page behind may have just changed height, so measure again first.
        lenisRef.current?.resize()
        if (lenisRef.current) lenisRef.current.scrollTo(top, { immediate: true, force: true })
        else window.scrollTo({ top })
      },
    }),
    [],
  )

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>
}
