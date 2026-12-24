import { Banner } from '../components/Banner'
import { BrandMark } from '../components/BrandMark'
import { CompanyMark } from '../components/CompanyMark'
import { HeroGradient } from '../components/HeroGradient'
import { Link } from '../components/Link'
import { MotionButton } from '../components/MotionButton'
import { StudioMark } from '../components/StudioMark'
import { WebIcon } from '../components/WebIcon'
import { COMPANIES, SHOW_3D_LOGO } from '../content'
import { ROUTE_PATHS } from '../lib/route'

const COMPANY_BANNER = COMPANIES.map(({ id, name }) => ({ text: name, icon: id === 'web' ? <WebIcon /> : <CompanyMark company={id} /> }))
const STUDIO_BANNER = ['A Studios', 'Made in Melbourne'].map((text) => ({ text, icon: <BrandMark /> }))

export function HomePage() {
  return (
    <>
      <section className="hero hero--tall">
        <HeroGradient id="hub" />
        <div className="wrap hero__grid hero__grid--even">
          <div className="hero__copy">
            <h1 className="hero__title hero__title--home">
              A Studios. <em className="hero__tagline">Ideas, built.</em>
            </h1>
            <p className="hero__lead">
              The Melbourne parent of three companies: folding drones, websites for businesses, and VCE exam practice.
            </p>
            <div>
              <Link href="#companies" className="btn btn--solid">
                Meet the companies
              </Link>
            </div>
          </div>
          <div className="hero__art hero__art--studio">
            {SHOW_3D_LOGO ? <StudioMark /> : <BrandMark className="hero__studio-mark" />}
          </div>
        </div>
        <MotionButton />
      </section>

      <Banner items={COMPANY_BANNER} />

      <section id="companies" tabIndex={-1} className="section">
        <div className="wrap">
          <h2 className="title title--spaced">The companies.</h2>
          <div className="cards">
            {COMPANIES.map((company) => (
              <Link key={company.id} href={ROUTE_PATHS[company.id]} className="company" data-company={company.id}>
                <CompanyMark company={company.id} className="company__mark" />
                <span className="company__copy">
                  <span className="company__name">{company.name}</span>
                  <span className="company__line">{company.line}</span>
                </span>
                <span className="company__status">{company.status}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Banner items={STUDIO_BANNER} variant="outline" />
    </>
  )
}
