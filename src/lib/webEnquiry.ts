/**
 * Web enquiries: the form's options, validation and the request that stores one in
 * Supabase. The options must match the table's checks (supabase/migrations). The table only lets the public
 * site insert, so nothing here can read enquiries back; they are read in the Supabase dashboard.
 */

export const PROJECT_TYPES = [
  { value: 'landing_page', label: 'A landing page' },
  { value: 'business_site', label: 'A business website' },
  { value: 'online_store', label: 'An online store' },
  { value: 'custom_store', label: 'A custom online store' },
  { value: 'interactive_site', label: 'An interactive site' },
  { value: 'redesign', label: 'A redesign' },
  { value: 'other', label: 'Something else' },
] as const

export const TIMELINES = [
  { value: 'asap', label: 'As soon as possible' },
  { value: '1_3_months', label: '1 to 3 months' },
  { value: '3_6_months', label: '3 to 6 months' },
  { value: 'flexible', label: 'Flexible' },
] as const

export const LOOKS = [
  { value: 'clean', label: 'Clean and simple' },
  { value: 'bold', label: 'Loud and bold' },
  { value: 'warm', label: 'Warm and friendly' },
  { value: 'dark', label: 'Dark and sleek' },
] as const

export const FEATURES = [
  { value: 'photos', label: 'Photo gallery' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'bookings', label: 'Bookings' },
  { value: 'prices', label: 'Price list' },
  { value: 'form', label: 'Enquiry form' },
  { value: 'map', label: 'Map and hours' },
] as const

export type Look = (typeof LOOKS)[number]['value']
export type Feature = (typeof FEATURES)[number]['value']
export type ProjectType = (typeof PROJECT_TYPES)[number]['value']
export type Timeline = (typeof TIMELINES)[number]['value']

/** What the form holds while someone answers: every field is a string, choices start empty. */
export interface WebEnquiryDraft {
  projectType: string
  company: string
  currentSite: string
  look: string
  /** Picked features, separated by commas in the order they were picked. */
  features: string
  timeline: string
  notes: string
  name: string
  email: string
  phone: string
}

export type WebEnquiryField = keyof WebEnquiryDraft

/** A row for public.web_enquiries; limits match the table's check constraints. */
export interface WebEnquiryRow {
  name: string
  email: string
  company: string | null
  phone: string | null
  project_type: ProjectType
  timeline: Timeline | null
  current_site: string | null
  details: string
}

export type ValidationResult =
  | { ok: true; row: WebEnquiryRow }
  | { ok: false; errors: Partial<Record<WebEnquiryField, string>> }

export const EMPTY_DRAFT: WebEnquiryDraft = {
  projectType: '',
  company: '',
  currentSite: '',
  look: '',
  features: '',
  timeline: '',
  notes: '',
  name: '',
  email: '',
  phone: '',
}

export const LIMITS = {
  name: 120,
  email: 254,
  company: 160,
  phone: 40,
  currentSite: 300,
  notes: 3500,
} as const

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

function isOneOf<T extends string>(value: string, options: readonly { value: T }[]): value is T {
  return options.some((option) => option.value === value)
}

function optional<T extends string>(value: T | ''): T | null {
  return value === '' ? null : value
}

export function isProjectType(value: string): value is ProjectType {
  return isOneOf(value, PROJECT_TYPES)
}

export function pickedFeatures(draft: WebEnquiryDraft): Feature[] {
  return draft.features.split(',').filter((value): value is Feature => isOneOf(value, FEATURES))
}

export function toggleFeature(draft: WebEnquiryDraft, feature: Feature): string {
  const picked = pickedFeatures(draft)
  return (picked.includes(feature) ? picked.filter((value) => value !== feature) : [...picked, feature]).join(',')
}

/** The answers without a column of their own, as the lines saved in the details column. */
function describeSite(draft: WebEnquiryDraft): string {
  const features = pickedFeatures(draft).map((value) => labelFor(value, FEATURES))
  return [
    `Look: ${labelFor(draft.look, LOOKS) || 'Not picked'}`,
    `On the site: ${features.join(', ') || 'Not picked'}`,
    `Notes: ${draft.notes.trim() || 'None'}`,
  ].join('\n')
}

export function validateWebEnquiry(draft: WebEnquiryDraft): ValidationResult {
  const trimmed = Object.fromEntries(
    Object.entries(draft).map(([field, value]) => [field, value.trim()]),
  ) as unknown as WebEnquiryDraft
  const errors: Partial<Record<WebEnquiryField, string>> = {}

  if (trimmed.name === '') errors.name = 'Tell us your name.'
  else if (trimmed.name.length > LIMITS.name) errors.name = `Keep it under ${LIMITS.name} characters.`

  if (!EMAIL_PATTERN.test(trimmed.email) || trimmed.email.length > LIMITS.email) {
    errors.email = 'Enter an email we can reply to.'
  }
  if (trimmed.company.length > LIMITS.company) errors.company = `Keep it under ${LIMITS.company} characters.`
  if (trimmed.phone.length > LIMITS.phone) errors.phone = `Keep it under ${LIMITS.phone} characters.`
  if (trimmed.currentSite.length > LIMITS.currentSite) {
    errors.currentSite = `Keep it under ${LIMITS.currentSite} characters.`
  }

  const { projectType, timeline } = trimmed
  const typeOk = isProjectType(projectType)
  const timelineOk = timeline === '' || isOneOf(timeline, TIMELINES)
  if (!typeOk) errors.projectType = 'Pick what you need.'
  if (!timelineOk) errors.timeline = 'Pick a timeline from the list.'

  if (trimmed.notes.length > LIMITS.notes) errors.notes = `Keep it under ${LIMITS.notes} characters.`

  if (Object.keys(errors).length > 0 || !typeOk || !timelineOk) return { ok: false, errors }

  return {
    ok: true,
    row: {
      name: trimmed.name,
      email: trimmed.email,
      company: optional(trimmed.company),
      phone: optional(trimmed.phone),
      project_type: projectType,
      timeline: optional(timeline),
      current_site: optional(trimmed.currentSite),
      details: describeSite(trimmed),
    },
  }
}

export interface SupabaseTarget {
  url: string
  publishableKey: string
}

/** A slow or sleeping database must not leave someone watching "Sending…" forever. */
export const SEND_TIMEOUT_MS = 10_000

/** Inserts the enquiry. Throws when the insert is refused or takes too long. */
export async function submitWebEnquiry(
  row: WebEnquiryRow,
  target: SupabaseTarget,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const response = await fetchImpl(`${target.url}/rest/v1/web_enquiries`, {
    method: 'POST',
    headers: {
      apikey: target.publishableKey,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error(`Enquiry was not saved (${response.status}): ${await response.text()}`)
  }
}

function labelFor(value: string, options: readonly { value: string; label: string }[]): string {
  return options.find((option) => option.value === value)?.label ?? ''
}

/** The enquiry as plain text, for people who end up emailing it instead. */
export function enquiryAsText(draft: WebEnquiryDraft): string {
  const lines: [string, string][] = [
    ['Name', draft.name],
    ['Email', draft.email],
    ['Phone', draft.phone],
    ['What I need', labelFor(draft.projectType, PROJECT_TYPES)],
    ['Business name', draft.company],
    ['Current website', draft.currentSite],
    ['Timeline', labelFor(draft.timeline, TIMELINES)],
  ]
  return lines
    .filter(([, value]) => value.trim() !== '')
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .concat(describeSite(draft))
    .join('\n')
}

/** Reads a saved draft back, dropping anything that isn't one of the form's fields. */
export function parseDraft(stored: string | null): WebEnquiryDraft {
  if (stored === null) return EMPTY_DRAFT
  try {
    const saved: unknown = JSON.parse(stored)
    if (typeof saved !== 'object' || saved === null) return EMPTY_DRAFT
    const values = new Map(Object.entries(saved))
    return Object.fromEntries(
      Object.keys(EMPTY_DRAFT).map((field) => {
        const value: unknown = values.get(field)
        return [field, typeof value === 'string' ? value : '']
      }),
    ) as unknown as WebEnquiryDraft
  } catch {
    return EMPTY_DRAFT
  }
}
