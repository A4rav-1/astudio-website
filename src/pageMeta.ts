import { ROUTE_PATHS, type RouteId } from './lib/route.ts'

export const SITE_URL = 'https://astudios.au'
export const SITE_NAME = 'A Studios'

export interface PageMeta {
  title: string
  description: string
  /** Picture shown when the page is shared, under public/. */
  image: string
}

export const PAGE_META: Readonly<Record<RouteId, PageMeta>> = {
  hub: {
    title: 'A Studios | Drones, websites and VCE exam practice',
    description: 'A Studios is the Melbourne parent of three companies: folding drones, websites for businesses, and VCE exam practice.',
    image: '/share/home.jpg',
  },
  drone: {
    title: 'A Drone Company | A Studios',
    description: 'A Drone Company is making a folding drone with swappable parts. Coming later.',
    image: '/share/drone.jpg',
  },
  web: {
    title: 'A Web Company | Business websites from $200 | A Studios',
    description: 'Websites for businesses in Melbourne, from a single page to a full online store. Business websites start at $200, with the first 30 days of hosting included.',
    image: '/share/web.jpg',
  },
  exam: {
    title: 'An Exam Company | A Studios',
    description: 'An Exam Company is making a practice app for VCE students. Coming later.',
    image: '/share/exam.jpg',
  },
  about: {
    title: 'About | A Studios',
    description: 'A Studios is the Melbourne studio behind A Drone Company, A Web Company and An Exam Company.',
    image: '/share/home.jpg',
  },
  start: {
    title: 'Get a website | A Studios',
    description: 'Sketch your website in a few quick questions and watch it take shape. Prices are shown up front, and we reply by email.',
    image: '/share/web.jpg',
  },
  privacy: {
    title: 'Privacy | A Studios',
    description: 'What A Studios does with the details you send, in plain words.',
    image: '/share/home.jpg',
  },
  missing: {
    title: 'Page not found | A Studios',
    description: 'That page isn’t here.',
    image: '/share/home.jpg',
  },
}

export function pageUrl(route: RouteId): string {
  return SITE_URL + (route === 'missing' ? '/' : ROUTE_PATHS[route])
}
