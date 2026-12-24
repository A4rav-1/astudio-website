import { Banner } from '../components/Banner'
import { CompanyMark } from '../components/CompanyMark'
import { HeroGradient } from '../components/HeroGradient'
import { Link } from '../components/Link'
import { MotionButton } from '../components/MotionButton'
import { SitePreview } from '../components/SitePreview'
import { WebIcon } from '../components/WebIcon'
import { BIGGER_PLANS, HOSTING_PLANS, MAIN_PLANS, startHref, WEB_STEPS, WORK } from '../content'

const BANNER = ['Company websites', 'Online stores', 'Redesigns'].map((text) => ({ text, icon: <WebIcon /> }))

export function WebPage() {
  return (
    <>
      <section className="hero hero--web">
        <HeroGradient id="web" />
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <h1 className="hero__title">
              Sites that <em>work.</em>
            </h1>
            <p className="hero__lead hero__lead--wide">
              A Web Company builds websites for businesses, from a single page to a full online store. Business websites start at $200.
            </p>
            <div className="actions">
              <Link href="#pricing" className="btn btn--gold">
                See pricing
              </Link>
              <Link href="#work" className="btn btn--ghost">
                See our work
              </Link>
            </div>
          </div>
          <CompanyMark company="web" className="hero__art hero__art--company" />
        </div>
        <MotionButton />
      </section>

      <Banner items={BANNER} variant="navy" />

      <section id="work" tabIndex={-1} className="section">
        <div className="wrap work">
          <h2 className="title">Our company’s portfolio.</h2>
          {WORK.map((work) => (
            <article key={work.url} className="work__item">
              <SitePreview preview={work.preview} displayUrl={work.displayUrl} alt={work.previewAlt} />
              <div className="work__copy">
                <span className="pill" data-company="web">
                  {work.kind}
                </span>
                <h3 className="work__name">{work.name}</h3>
                <p className="lead">{work.body}</p>
                <a className="text-link" href={work.url} target="_blank" rel="noreferrer">
                  {work.linkLabel}
                  <span className="visually-hidden">: {work.name} (opens in a new tab)</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--navy">
        <div className="wrap">
          <h2 className="title title--spaced">How it goes.</h2>
          <ol className="steps">
            {WEB_STEPS.map((step, index) => (
              <li key={step.title} className="steps__item">
                <span className="steps__number" aria-hidden="true">
                  {index + 1}
                </span>
                <strong className="steps__title">{step.title}</strong>
                <span className="steps__body">{step.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" tabIndex={-1} className="section">
        <div className="wrap">
          <div className="stack title--spaced">
            <h2 className="title">What it costs.</h2>
            <p className="lead">
              Starting prices in Australian dollars. Pick one to sketch your site with us, and we’ll quote the work upfront.
            </p>
          </div>
          <div className="plans">
            {MAIN_PLANS.map((plan) => (
              <div key={plan.title} className="plan">
                <h3 className="plan__title">{plan.title}</h3>
                <p className="plan__body">{plan.body}</p>
                <p className="plan__price">From ${plan.from}</p>
                <ul className="plan__list">
                  {plan.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link href={startHref(plan.projectType)} className="btn btn--ghost plan__action">
                  {plan.action}
                </Link>
              </div>
            ))}
          </div>
          <ul className="bigger">
            {BIGGER_PLANS.map((plan) => (
              <li key={plan.title} className="bigger__item">
                <div className="bigger__copy">
                  <h3 className="row-title">{plan.title}</h3>
                  <p className="row-body">{plan.body}</p>
                </div>
                <p className="bigger__price">From ${plan.from}</p>
                <Link href={startHref(plan.projectType)} className="btn btn--ghost bigger__action">
                  {plan.action}
                </Link>
              </li>
            ))}
          </ul>
          <p className="soft redesign">
            Already have a site?{' '}
            <Link href={startHref('redesign')} className="text-link">
              Ask about a redesign
            </Link>
          </p>
        </div>
      </section>

      <section id="hosting" className="section section--navy">
        <div className="wrap hosting">
          <div className="stack">
            <h2 className="title">
              Your first month is <em>on us.</em>
            </h2>
            <p className="lead">
              Every website comes with 30 days of hosting, monitoring, small content updates, support and one maintenance meeting. After
              that, pick a plan or move your site elsewhere. No lock-in contract.
            </p>
          </div>
          <ul className="hosting__plans">
            {HOSTING_PLANS.map((plan) => (
              <li key={plan.title} className="hosting__plan">
                <div className="hosting__copy">
                  <h3 className="row-title">{plan.title}</h3>
                  <p className="row-body">{plan.body}</p>
                </div>
                <p className="hosting__price">
                  ${plan.perMonth} <span>a month</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
