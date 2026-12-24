import { ROUTE_PATHS, type CompanyRouteId } from './lib/route'
import type { ProjectType } from './lib/webEnquiry'

export type CalloutAnchorId = 'body' | 'hinge' | 'motor' | 'moduleBay' | 'moduleSwap' | 'airframe'

export interface CalloutCopy {
  id: CalloutAnchorId
  label: string
  step: number
}

export interface GradientColors {
  color1: string
  color2: string
  color3: string
}

export type GradientId = 'hub' | 'web' | 'exam'

/** The public addresses, each for its own purpose. Billing, admin and personal ones stay off the site. */
export const EMAILS = {
  general: 'hello@astudios.au',
  sales: 'sales@astudios.au',
  form: 'contact@astudios.au',
} as const
export const COPYRIGHT = '© 2026 A Studios, Melbourne, Australia'

export const BRAND_COLORS = {
  red: '#F90500',
  yellow: '#FDC107',
  blue: '#155BBF',
  navy: '#031428',
} as const

/** Colours for the moving gradient behind each opening screen. */
export const GRADIENTS: Readonly<Record<GradientId, GradientColors>> = {
  hub: { color1: '#155BBF', color2: '#0A2F73', color3: '#020A14' },
  web: { color1: '#C99A06', color2: '#5C4303', color3: '#140E02' },
  exam: { color1: '#C41410', color2: '#5E0A08', color3: '#150404' },
}

/** The 3D logo on the home page is parked. Set to true to bring it back in place of the flat one. */
export const SHOW_3D_LOGO: boolean = false

/** The words on the opening countdown. */
export const LOADER = { wordmark: 'A Studios', left: 'Drones · Websites · Exam practice', right: 'Melbourne, Australia' } as const

export const COMING_LATER = 'Coming later'

export interface NavLink {
  label: string
  href: string
  comingLater: boolean
}

export const NAV_LINKS: readonly NavLink[] = [
  { label: 'Drones', href: ROUTE_PATHS.drone, comingLater: true },
  { label: 'Web', href: ROUTE_PATHS.web, comingLater: false },
  { label: 'Exam', href: ROUTE_PATHS.exam, comingLater: true },
  { label: 'About', href: ROUTE_PATHS.about, comingLater: false },
]

/** Goes to the prices, never straight to the form: people see what it costs before they start. */
export const NAV_CTA = { label: 'Get a website', href: `${ROUTE_PATHS.web}#pricing` } as const

export interface CompanyCopy {
  id: CompanyRouteId
  name: string
  line: string
  status: string
}

export const COMPANIES: readonly CompanyCopy[] = [
  { id: 'drone', name: 'A Drone Company', line: 'A folding drone with swappable parts.', status: COMING_LATER },
  { id: 'web', name: 'A Web Company', line: 'Websites and online stores for businesses.', status: 'Open now' },
  { id: 'exam', name: 'An Exam Company', line: 'Exam practice for VCE students.', status: COMING_LATER },
]

export interface WorkCopy {
  name: string
  /** Kind of site, shown as a small tag above the name. */
  kind: string
  body: string
  url: string
  displayUrl: string
  /** Screenshot under public/. */
  preview: string
  previewAlt: string
  linkLabel: string
}

export const WORK: readonly WorkCopy[] = [
  {
    name: 'Krunchee Nutty Galore',
    kind: 'Ecommerce',
    body: 'An online store for nuts and snacks. The owners run orders and stock from their own admin portal.',
    url: 'https://kruncheenuttygalore.com.au/',
    displayUrl: 'kruncheenuttygalore.com.au',
    preview: 'work/krunchee.webp',
    previewAlt: 'Krunchee Nutty Galore home page',
    linkLabel: 'Visit the store',
  },
  {
    name: 'VKD Consultants',
    kind: 'Landing page',
    body: 'A company website for a bookkeeping firm.',
    url: 'https://www.vkdconsultants.com.au/',
    displayUrl: 'vkdconsultants.com.au',
    preview: 'work/vkd.webp',
    previewAlt: 'VKD Consultants home page',
    linkLabel: 'Visit the site',
  },
]

export interface StepCopy {
  title: string
  body: string
}

export const WEB_STEPS: readonly StepCopy[] = [
  { title: 'Tell us', body: 'Pick a starting price, then sketch your site in a few quick questions. We reply by email.' },
  { title: 'Agree on it', body: 'You get a written list of what’s included, a price and a delivery date before work starts.' },
  { title: 'Build it', body: 'You see the site as it comes together and tell us what to change.' },
  { title: 'Go live', body: 'We put it on your domain and look after it for the first 30 days.' },
]

export interface PlanCopy {
  title: string
  body: string
  /** Lowest price in whole Australian dollars. */
  from: number
  /** Picked for the visitor when they open the form from this plan. */
  projectType: ProjectType
  action: string
}

export interface MainPlanCopy extends PlanCopy {
  includes: readonly string[]
}

export const MAIN_PLANS: readonly MainPlanCopy[] = [
  {
    title: 'Landing page',
    body: 'One page for a single offer or campaign.',
    from: 150,
    projectType: 'landing_page',
    action: 'Get a landing page',
    includes: ['One clear action for visitors', 'Contact form', 'Basic search setup'],
  },
  {
    title: 'Business website',
    body: 'Show people what you do and how to reach you.',
    from: 200,
    projectType: 'business_site',
    action: 'Get a business website',
    includes: ['Company and service details', 'Enquiry form', 'Basic search setup'],
  },
  {
    title: 'Online store',
    body: 'Sell your products online.',
    from: 650,
    projectType: 'online_store',
    action: 'Get an online store',
    includes: ['Product catalogue and cart', 'Checkout and payment setup', 'Stock tools'],
  },
]

export const BIGGER_PLANS: readonly PlanCopy[] = [
  {
    title: 'Interactive site',
    body: 'Animation or a feature people can play with.',
    from: 650,
    projectType: 'interactive_site',
    action: 'Get an interactive site',
  },
  {
    title: 'Custom online store',
    body: 'A store shaped around how you sell, with one custom workflow.',
    from: 900,
    projectType: 'custom_store',
    action: 'Get a custom store',
  },
]

export interface StartChoice {
  projectType: ProjectType
  title: string
  price: string
}

/** The form's first question. Every choice carries its price, for people who arrive without seeing the pricing. */
export const START_CHOICES: readonly StartChoice[] = [
  ...[...MAIN_PLANS, ...BIGGER_PLANS].map(({ projectType, title, from }) => ({ projectType, title, price: `From $${from}` })),
  { projectType: 'redesign', title: 'Redesign', price: 'Quoted for you' },
  { projectType: 'other', title: 'Something else', price: 'Quoted for you' },
]

export interface HostingCopy {
  title: string
  body: string
  perMonth: number
}

export const HOSTING_PLANS: readonly HostingCopy[] = [
  { title: 'Hosting', body: 'We keep your site online and watch for problems.', perMonth: 15 },
  { title: 'Hosting and maintenance', body: 'Adds small updates, support and a meeting each month.', perMonth: 29 },
]

/** The form's address with a project type already picked. */
export function startHref(projectType: ProjectType): string {
  return `${ROUTE_PATHS.start}?type=${projectType}`
}

export const DRONE_STEPS: readonly StepCopy[] = [
  { title: 'Stowed', body: 'A solid body with the arms folded flat along the frame.' },
  { title: 'Arms out', body: 'Each arm swings out on its hinge and locks into place.' },
  { title: 'Spin up', body: 'The props come up to speed and it lifts off.' },
  { title: 'Swap modules', body: 'Modules dock into the frame. Change the module, change the job.' },
  { title: 'Ready', body: 'One airframe, set up for whatever the day needs.' },
]

export const DRONE_CALLOUTS: readonly CalloutCopy[] = [
  { id: 'body', label: 'Stowage body', step: 0 },
  { id: 'hinge', label: 'Locking hinge', step: 1 },
  { id: 'motor', label: 'Props up to speed', step: 2 },
  { id: 'moduleBay', label: 'Module bay', step: 3 },
  { id: 'moduleSwap', label: 'Swappable module', step: 3 },
  { id: 'airframe', label: 'One airframe', step: 4 },
]
