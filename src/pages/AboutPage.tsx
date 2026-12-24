import { CompanyMark } from '../components/CompanyMark'
import { HeroGradient } from '../components/HeroGradient'
import { Link } from '../components/Link'
import { MotionButton } from '../components/MotionButton'
import { COMPANIES, EMAILS } from '../content'
import { ROUTE_PATHS } from '../lib/route'

export function AboutPage() {
  return (
    <>
      <section className="about">
        <HeroGradient id="hub" />
        <MotionButton className="motion--top" />
        <div className="wrap about__copy">
          <h1 className="about__title">
            The studio behind <em>three companies.</em>
          </h1>
          <div className="about__text">
            <p>A Studios is based in Melbourne, Australia. It’s the parent company of A Drone Company, A Web Company and An Exam Company.</p>
            <p>
              A Web Company is open now and builds websites for businesses. The folding drone and the VCE practice app are still being made.
            </p>
            <p>
              <a className="text-link" href={`mailto:${EMAILS.general}`}>
                {EMAILS.general}
              </a>
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2 className="title title--spaced">The companies.</h2>
          <ul className="company-list">
            {COMPANIES.map((company) => (
              <li key={company.id}>
                <Link href={ROUTE_PATHS[company.id]} data-company={company.id}>
                  <CompanyMark company={company.id} />
                  <span className="company-list__name">{company.name}</span>
                  <span className="company-list__status">{company.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
