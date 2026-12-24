import { Link } from '../components/Link'
import { ROUTE_PATHS } from '../lib/route'

export function MissingPage() {
  return (
    <section className="privacy missing">
      <div className="wrap stack">
        <h1 className="privacy__title">
          That page <em>isn’t here.</em>
        </h1>
        <p className="lead">The link may be old, or the address may have a typo.</p>
        <div>
          <Link href={ROUTE_PATHS.hub} className="btn btn--solid">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  )
}
