import { isCompanyRoute, type CompanyRouteId, type RouteId } from './route'

/** The glossy company logo, on a shared square canvas so all three keep one scale. */
export function companyMarkSrc(company: CompanyRouteId, baseUrl: string): string {
  return `${baseUrl}marks/${company}.webp`
}

export interface Favicon {
  href: string
  type: 'image/png' | 'image/svg+xml'
}

export function faviconForRoute(route: RouteId, baseUrl: string): Favicon {
  // The form belongs to A Web Company, so it shares that icon.
  if (route === 'web' || route === 'start') return { href: `${baseUrl}marks/web-icon.svg`, type: 'image/svg+xml' }
  if (!isCompanyRoute(route)) return { href: `${baseUrl}mark-icon.png`, type: 'image/png' }
  return { href: `${baseUrl}marks/${route}-icon.png`, type: 'image/png' }
}
