import { EMPTY_DRAFT, isProjectType, parseDraft, type WebEnquiryDraft } from './webEnquiry'

/** Where someone is up to in the form. Kept for this tab only, so a reload or a wander off doesn't lose it. */
export interface EnquiryProgress {
  draft: WebEnquiryDraft
  step: number
}

const DRAFT_KEY = 'astudio:enquiry-draft'
const STEP_KEY = 'astudio:enquiry-step'

function alreadyPicked(): boolean {
  const state: unknown = window.history.state
  return typeof state === 'object' && state !== null && 'picked' in state
}

/** Remembers that this visit's price button has been used, so a reload keeps any later change of mind. */
export function markPicked(): void {
  const state: unknown = window.history.state
  window.history.replaceState({ ...(typeof state === 'object' ? state : null), picked: true }, '')
}

export function loadProgress(lastStep: number): EnquiryProgress {
  let draft = EMPTY_DRAFT
  let step = 0
  try {
    draft = parseDraft(sessionStorage.getItem(DRAFT_KEY))
    step = Number(sessionStorage.getItem(STEP_KEY)) || 0
  } catch {
    // Storage is blocked, so start empty.
  }
  step = Math.min(Math.max(Math.trunc(step), 0), lastStep)
  const picked = new URLSearchParams(window.location.search).get('type') ?? ''
  // Coming from a price button answers the first question.
  if (isProjectType(picked) && !alreadyPicked()) return { draft: { ...draft, projectType: picked }, step: Math.max(step, 1) }
  return { draft, step: isProjectType(draft.projectType) ? step : 0 }
}

export function saveProgress({ draft, step }: EnquiryProgress): void {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    sessionStorage.setItem(STEP_KEY, String(step))
  } catch {
    // Storage is blocked. The form still works without it.
  }
}

export function forgetProgress(): void {
  try {
    sessionStorage.removeItem(DRAFT_KEY)
    sessionStorage.removeItem(STEP_KEY)
  } catch {
    // Nothing was stored.
  }
}
