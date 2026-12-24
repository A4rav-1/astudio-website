export const COMPANY_ROUTE_IDS = ['drone', 'web', 'exam'] as const
export type CompanyRouteId = (typeof COMPANY_ROUTE_IDS)[number]
export type RouteId = 'hub' | CompanyRouteId | 'about' | 'start' | 'privacy' | 'missing'

/** Every page with an address of its own. GitHub Pages serves each from <path>/index.html, hence the trailing slashes. */
export const ROUTE_PATHS: Readonly<Record<Exclude<RouteId, 'missing'>, string>> = {
  hub: '/',
  drone: '/drone/',
  web: '/web/',
  exam: '/exam/',
  about: '/about/',
  start: '/start/',
  privacy: '/privacy/',
}

export const PUBLIC_ROUTE_IDS = Object.keys(ROUTE_PATHS) as (keyof typeof ROUTE_PATHS)[]

export function isCompanyRoute(route: RouteId): route is CompanyRouteId {
  return (COMPANY_ROUTE_IDS as readonly string[]).includes(route)
}

const ROUTE_BY_PATH: ReadonlyMap<string, RouteId> = new Map(PUBLIC_ROUTE_IDS.map((route) => [ROUTE_PATHS[route], route]))

export function parsePath(pathname: string): RouteId {
  const path = pathname.toLowerCase().replace(/index\.html$/, '').replace(/\/*$/, '/')
  return ROUTE_BY_PATH.get(path) ?? 'missing'
}

/**
 * The site used to keep its pages in the hash (`#/web`). Returns the matching address so
 * old links still work, or null when the hash is empty or an in-page anchor.
 */
export function pathFromOldHash(hash: string): string | null {
  if (!hash.startsWith('#/')) return null
  const route = parsePath(hash.slice(1))
  return route === 'missing' ? '/' : ROUTE_PATHS[route as keyof typeof ROUTE_PATHS]
}
