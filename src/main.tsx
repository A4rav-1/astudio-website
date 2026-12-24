import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'lenis/dist/lenis.css'
import './styles/global.css'
import './styles/site.css'
import App from './App.tsx'
import { pathFromOldHash } from './lib/route'
import { reloadOnStaleBuild } from './lib/staleBuild'

reloadOnStaleBuild()

const movedTo = pathFromOldHash(window.location.hash)
if (movedTo !== null) window.history.replaceState(null, '', movedTo)
window.history.scrollRestoration = 'manual'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root is missing from index.html')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
