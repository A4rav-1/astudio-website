import { useSyncExternalStore, type ComponentType } from 'react'
import { Loader } from './components/Loader'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { isCompanyRoute, type RouteId } from './lib/route'
import { AboutPage } from './pages/AboutPage'
import { DronePage } from './pages/DronePage'
import { ExamPage } from './pages/ExamPage'
import { HomePage } from './pages/HomePage'
import { MissingPage } from './pages/MissingPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { StartPage } from './pages/StartPage'
import { WebPage } from './pages/WebPage'
import { isOpened, markOpened, subscribeOpened } from './providers/openingStore'
import { RouterProvider } from './providers/RouterProvider'
import { useRouter } from './providers/routerContext'
import { SmoothScrollProvider } from './providers/SmoothScrollProvider'

const PAGES: Readonly<Record<RouteId, ComponentType>> = {
  hub: HomePage,
  drone: DronePage,
  web: WebPage,
  exam: ExamPage,
  about: AboutPage,
  start: StartPage,
  privacy: PrivacyPage,
  missing: MissingPage,
}

function Site() {
  const { route, address } = useRouter()
  const Page = PAGES[route]
  return (
    <div className="site" data-company={isCompanyRoute(route) ? route : undefined}>
      <SiteHeader key={`header ${address}`} />
      {/* A new key per address, so /start/ and /start/?type=redesign each start fresh. */}
      <main id="main" key={address} tabIndex={-1}>
        <Page />
      </main>
      <SiteFooter route={route} />
    </div>
  )
}

export default function App() {
  const opened = useSyncExternalStore(subscribeOpened, isOpened)
  return (
    <SmoothScrollProvider>
      <RouterProvider>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {!opened && <Loader onDone={markOpened} />}
        <Site />
      </RouterProvider>
    </SmoothScrollProvider>
  )
}
