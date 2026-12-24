import { createContext, useContext } from 'react'

export interface SmoothScrollApi {
  /** Glides to a position or an element. Jumps when motion is reduced. */
  scrollTo: (target: number | HTMLElement) => void
  jumpTo: (top: number) => void
}

export const SmoothScrollContext = createContext<SmoothScrollApi | null>(null)

export function useSmoothScroll(): SmoothScrollApi {
  const api = useContext(SmoothScrollContext)
  if (!api) throw new Error('useSmoothScroll must be used inside <SmoothScrollProvider>')
  return api
}
