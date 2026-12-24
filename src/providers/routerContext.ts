import { createContext, useContext } from 'react'
import type { RouteId } from '../lib/route'

export interface RouterApi {
  route: RouteId
  /** The path and search of the page on show. */
  address: string
  /** Goes to an address on this site, such as `/web/`, `/start/?type=online_store` or `#pricing`. */
  navigate: (href: string) => void
}

export const RouterContext = createContext<RouterApi | null>(null)

export function useRouter(): RouterApi {
  const api = useContext(RouterContext)
  if (!api) throw new Error('useRouter must be used inside <RouterProvider>')
  return api
}
