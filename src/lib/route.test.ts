import { describe, expect, it } from 'vitest'
import { isCompanyRoute, parsePath, pathFromOldHash, PUBLIC_ROUTE_IDS, ROUTE_PATHS } from './route'

describe('parsePath', () => {
  it('finds every page from its own address', () => {
    for (const route of PUBLIC_ROUTE_IDS) expect(parsePath(ROUTE_PATHS[route])).toBe(route)
  })

  it('ignores case, a missing trailing slash and index.html', () => {
    expect(parsePath('/Web')).toBe('web')
    expect(parsePath('/drone')).toBe('drone')
    expect(parsePath('/about/index.html')).toBe('about')
  })

  it('reports unknown addresses as missing', () => {
    expect(parsePath('/nope/')).toBe('missing')
    expect(parsePath('/web/extra')).toBe('missing')
  })
})

describe('pathFromOldHash', () => {
  it('sends old hash links to the new address', () => {
    expect(pathFromOldHash('#/web')).toBe('/web/')
    expect(pathFromOldHash('#/Drone/')).toBe('/drone/')
    expect(pathFromOldHash('#/')).toBe('/')
    expect(pathFromOldHash('#/gone')).toBe('/')
  })

  it('leaves in-page anchors alone', () => {
    expect(pathFromOldHash('#pricing')).toBeNull()
    expect(pathFromOldHash('')).toBeNull()
  })
})

describe('isCompanyRoute', () => {
  it('is true only for the company pages', () => {
    expect(isCompanyRoute('drone')).toBe(true)
    expect(isCompanyRoute('hub')).toBe(false)
    expect(isCompanyRoute('start')).toBe(false)
  })
})
