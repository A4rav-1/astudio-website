import { describe, expect, it, vi } from 'vitest'
import { EMPTY_DRAFT, enquiryAsText, parseDraft, submitWebEnquiry, toggleFeature, validateWebEnquiry, type WebEnquiryDraft, type WebEnquiryRow } from './webEnquiry'

const COMPLETE: WebEnquiryDraft = {
  name: '  Sam Lee ',
  email: 'sam@example.com',
  company: '',
  phone: '0400 000 000',
  projectType: 'online_store',
  timeline: 'flexible',
  currentSite: '',
  look: 'warm',
  features: 'reviews,map',
  notes: ' We sell coffee beans. ',
}

const TARGET = { url: 'https://project.supabase.co', publishableKey: 'sb_publishable_test' }

describe('validateWebEnquiry', () => {
  it('turns a complete draft into a trimmed row, with blank optional fields as null', () => {
    expect(validateWebEnquiry(COMPLETE)).toEqual({
      ok: true,
      row: {
        name: 'Sam Lee',
        email: 'sam@example.com',
        company: null,
        phone: '0400 000 000',
        project_type: 'online_store',
        timeline: 'flexible',
        current_site: null,
        details: 'Look: Warm and friendly\nOn the site: Reviews, Map and hours\nNotes: We sell coffee beans.',
      },
    })
  })

  it('lets people skip everything except the kind of site, a name and an email', () => {
    const result = validateWebEnquiry({ ...EMPTY_DRAFT, projectType: 'other', name: 'Sam', email: 'sam@example.com' })
    expect(result.ok && result.row).toMatchObject({ timeline: null, company: null, details: 'Look: Not picked\nOn the site: Not picked\nNotes: None' })
  })

  it('reports every missing required field at once', () => {
    const result = validateWebEnquiry(EMPTY_DRAFT)
    expect(result.ok ? [] : Object.keys(result.errors).sort()).toEqual(['email', 'name', 'projectType'])
  })

  it('rejects a bad email, an unknown choice and over-long text', () => {
    const result = validateWebEnquiry({ ...COMPLETE, email: 'sam@', timeline: 'yesterday', company: 'x'.repeat(161) })
    expect(result.ok ? [] : Object.keys(result.errors).sort()).toEqual(['company', 'email', 'timeline'])
  })
})

describe('toggleFeature', () => {
  it('adds a feature at the end, takes it off again and ignores anything unknown', () => {
    const draft = { ...EMPTY_DRAFT, features: 'reviews,jetpack' }
    expect(toggleFeature(draft, 'map')).toBe('reviews,map')
    expect(toggleFeature(draft, 'reviews')).toBe('')
  })
})

describe('enquiryAsText', () => {
  it('writes the choices as people saw them and leaves out blanks', () => {
    expect(enquiryAsText(COMPLETE)).toBe(
      [
        'Name: Sam Lee',
        'Email: sam@example.com',
        'Phone: 0400 000 000',
        'What I need: An online store',
        'Timeline: Flexible',
        'Look: Warm and friendly',
        'On the site: Reviews, Map and hours',
        'Notes: We sell coffee beans.',
      ].join('\n'),
    )
  })
})

describe('parseDraft', () => {
  it('reads back what was saved', () => {
    expect(parseDraft(JSON.stringify(COMPLETE))).toEqual(COMPLETE)
  })

  it('starts empty when nothing usable was saved', () => {
    for (const stored of [null, 'not json', 'null', '4']) expect(parseDraft(stored)).toEqual(EMPTY_DRAFT)
  })

  it('ignores unknown fields and values that are not text', () => {
    expect(parseDraft('{"name":"Sam","email":5,"extra":"x"}')).toEqual({ ...EMPTY_DRAFT, name: 'Sam' })
  })
})

describe('submitWebEnquiry', () => {
  const row: WebEnquiryRow = {
    name: 'Sam',
    email: 'sam@example.com',
    company: null,
    phone: null,
    project_type: 'business_site',
    timeline: 'asap',
    current_site: null,
    details: 'A site for my cafe please.',
  }

  it('posts the row to the web_enquiries table with a time limit', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 201 }))
    await submitWebEnquiry(row, TARGET, fetchImpl)
    const [url, options] = fetchImpl.mock.calls[0]
    expect(url).toBe('https://project.supabase.co/rest/v1/web_enquiries')
    expect(options).toMatchObject({ method: 'POST', body: JSON.stringify(row), headers: { apikey: 'sb_publishable_test', Prefer: 'return=minimal' } })
    expect(options?.signal).toBeInstanceOf(AbortSignal)
  })

  it('throws with the status and message when Supabase refuses the insert', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response('violates check constraint', { status: 400 }))
    await expect(submitWebEnquiry(row, TARGET, fetchImpl)).rejects.toThrow('Enquiry was not saved (400): violates check constraint')
  })
})
