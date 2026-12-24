/// <reference types="node" />
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { companyMarkSrc, faviconForRoute } from './companyMarks'
import { COMPANY_ROUTE_IDS, PUBLIC_ROUTE_IDS } from './route'

describe('logo files', () => {
  it('exist for every company and every page icon', () => {
    for (const company of COMPANY_ROUTE_IDS) expect(existsSync('public' + companyMarkSrc(company, '/'))).toBe(true)
    for (const route of PUBLIC_ROUTE_IDS) expect(existsSync('public' + faviconForRoute(route, '/').href)).toBe(true)
  })

  it('uses the A Studios mark on the home page', () => {
    expect(faviconForRoute('hub', '/')).toEqual({ href: '/mark-icon.png', type: 'image/png' })
  })
})
