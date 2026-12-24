/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { headForRoute, robotsTxt, sitemapXml } from './src/lib/headTags.ts'
import { PUBLIC_ROUTE_IDS, ROUTE_PATHS } from './src/lib/route.ts'

/** GitHub Pages has no server rules, so every page gets a real HTML file with its own title and share details. */
function staticPages(): Plugin {
  return {
    name: 'astudios-static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (!index || index.type !== 'asset') throw new Error('index.html was not built before the static pages')
      const html = String(index.source)
      for (const route of PUBLIC_ROUTE_IDS) {
        const page = headForRoute(html, route)
        if (route === 'hub') index.source = page
        else this.emitFile({ type: 'asset', fileName: `${ROUTE_PATHS[route].slice(1)}index.html`, source: page })
      }
      this.emitFile({ type: 'asset', fileName: '404.html', source: headForRoute(html, 'missing') })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() })
    },
  }
}

export default defineConfig({
  plugins: [react(), staticPages()],
  server: { port: 5181, strictPort: true },
  preview: { port: 5181, strictPort: true },
  build: { chunkSizeWarningLimit: 1000 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
