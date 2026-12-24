/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PAGE_META } from '../pageMeta'
import { headForRoute, robotsTxt, sitemapXml } from './headTags'
import { PUBLIC_ROUTE_IDS } from './route'

const INDEX = readFileSync('index.html', 'utf8')

describe('headForRoute', () => {
  it('gives every page its own title, address and share picture', () => {
    const pages = PUBLIC_ROUTE_IDS.map((route) => headForRoute(INDEX, route))
    expect(new Set(pages.map((page) => /<title>([^<]*)</.exec(page)?.[1])).size).toBe(PUBLIC_ROUTE_IDS.length)
    const web = headForRoute(INDEX, 'web')
    expect(web).toContain('<link rel="canonical" href="https://astudios.au/web/" />')
    expect(web).toContain('content="https://astudios.au/share/web.jpg"')
  })

  it('keeps a dollar price in the text exactly as written', () => {
    expect(PAGE_META.web.description).toContain('$200')
    expect(headForRoute(INDEX, 'web')).toContain('start at $200, with')
  })

  it('tells search engines to skip the not-found page', () => {
    const page = headForRoute(INDEX, 'missing')
    expect(page).toContain('noindex')
    expect(page).not.toContain('rel="canonical"')
  })

  it('fails loudly if index.html loses a tag', () => {
    expect(() => headForRoute('<html></html>', 'web')).toThrow('missing a tag')
  })
})

describe('search engine files', () => {
  it('lists every public page once', () => {
    expect(sitemapXml().match(/<loc>/g)).toHaveLength(PUBLIC_ROUTE_IDS.length)
    expect(sitemapXml()).not.toContain('missing')
  })

  it('points robots at the sitemap', () => {
    expect(robotsTxt()).toContain('Sitemap: https://astudios.au/sitemap.xml')
  })
})
