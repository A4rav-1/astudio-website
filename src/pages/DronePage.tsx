import { ComingLater } from '../components/ComingLater'
import { DroneStage } from '../components/DroneStage'
import { Link } from '../components/Link'
import { ROUTE_PATHS } from '../lib/route'

export function DronePage() {
  return (
    <section className="drone">
      <div className="drone__intro">
        <div className="wrap">
          <div className="drone__copy">
            <ComingLater />
            <h1 className="hero__title drone__title">
              Built to
              <br />
              <em>unfold.</em>
            </h1>
            <p className="drone__lead">A Drone Company is making a folding drone with swappable parts.</p>
            <Link href={ROUTE_PATHS.hub + '#companies'} className="btn btn--ghost">
              See all three companies
            </Link>
          </div>
        </div>
      </div>
      <DroneStage />
    </section>
  )
}
