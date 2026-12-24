import { PAGE_META, pageUrl, SITE_URL } from '../pageMeta.ts'
import { PUBLIC_ROUTE_IDS, type RouteId } from './route.ts'

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`index.html is missing a tag matching ${pattern}`)
  return html.replace(pattern, () => replacement)
}

/** Gives a page its own title, description and share details, so Google and chat apps see the right page. */
export function headForRoute(html: string, route: RouteId): string {
  const { title, description, image } = PAGE_META[route]
  const tags: [RegExp, string][] = [
    [/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`],
    [/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(description)}" />`],
    [/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escapeHtml(title)}" />`],
    [/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escapeHtml(description)}" />`],
    [/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${pageUrl(route)}" />`],
    [/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${SITE_URL}${image}" />`],
    [/<link rel="canonical"[^>]*>/, route === 'missing' ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${pageUrl(route)}" />`],
  ]
  return tags.reduce((page, [pattern, tag]) => replaceOnce(page, pattern, tag), html)
}

export function sitemapXml(): string {
  const urls = PUBLIC_ROUTE_IDS.map((route) => `  <url><loc>${pageUrl(route)}</loc></url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
}
