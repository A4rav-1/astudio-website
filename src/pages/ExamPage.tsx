import { ComingLater } from '../components/ComingLater'
import { CompanyMark } from '../components/CompanyMark'
import { HeroGradient } from '../components/HeroGradient'
import { Link } from '../components/Link'
import { MotionButton } from '../components/MotionButton'
import { ROUTE_PATHS } from '../lib/route'

export function ExamPage() {
  return (
    <section className="hero hero--tall hero--exam">
      <HeroGradient id="exam" />
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <ComingLater />
          <h1 className="hero__title hero__title--exam">
            Ready for
            <br />
            <em>the exam.</em>
          </h1>
          <p className="hero__lead">An Exam Company is making a practice app for VCE students.</p>
          <div>
            <Link href={ROUTE_PATHS.hub + '#companies'} className="btn btn--ghost">
              See all three companies
            </Link>
          </div>
        </div>
        <CompanyMark company="exam" className="hero__art hero__art--company hero__art--exam" />
      </div>
      <MotionButton />
    </section>
  )
}
