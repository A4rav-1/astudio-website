import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { EMAILS, START_CHOICES } from '../content'
import { forgetProgress, loadProgress, markPicked, saveProgress } from '../lib/enquiryStore'
import { ROUTE_PATHS } from '../lib/route'
import { SUPABASE } from '../lib/supabase'
import {
  EMPTY_DRAFT,
  FEATURES,
  LIMITS,
  LOOKS,
  pickedFeatures,
  submitWebEnquiry,
  TIMELINES,
  toggleFeature,
  validateWebEnquiry,
  type WebEnquiryDraft,
  type WebEnquiryField,
} from '../lib/webEnquiry'
import { useSmoothScroll } from '../providers/smoothScrollContext'
import { Link } from './Link'
import { SendFailure } from './SendFailure'
import { SiteSketch } from './SiteSketch'
import { WebIcon } from './WebIcon'
import './BuildForm.css'

type SubmitState = 'idle' | 'sending' | 'sent' | 'failed'
type StepId = 'type' | 'name' | 'look' | 'features' | 'timing' | 'contact'

const STEPS: readonly StepId[] = ['type', 'name', 'look', 'features', 'timing', 'contact']
const LAST_STEP = STEPS.length - 1

const QUESTIONS: Readonly<Record<StepId, { title: ReactNode; help: string }>> = {
  type: { title: <>What are we <em>building?</em></>, help: 'These are starting prices in Australian dollars.' },
  name: { title: <>What’s it <em>called?</em></>, help: 'Type your business name and watch the page.' },
  look: { title: <>How should it <em>feel?</em></>, help: 'Pick the closest one. Nothing is locked in.' },
  features: { title: <>What goes <em>on it?</em></>, help: 'Pick as many as you like. If one changes the price, we’ll tell you first.' },
  timing: { title: <>When do you <em>need it?</em></>, help: 'A rough idea is fine.' },
  contact: { title: <>Where do we <em>reply?</em></>, help: 'We’ll read your answers and email you back.' },
}

/** The answers each optional step collects. A step with none of them filled in offers "Skip" instead of "Next". */
const OPTIONAL_ANSWERS: Partial<Record<StepId, readonly WebEnquiryField[]>> = {
  name: ['company', 'currentSite'],
  look: ['look'],
  features: ['features'],
  timing: ['timeline', 'notes'],
}

interface TextFieldProps {
  field: WebEnquiryField
  label: string
  value: string
  error?: string
  onChange: (field: WebEnquiryField, value: string) => void
  maxLength: number
  type?: 'text' | 'email' | 'tel' | 'url'
  autoComplete?: string
  optional?: boolean
  big?: boolean
  multiline?: boolean
}

function TextField({ field, label, value, error, onChange, maxLength, type = 'text', autoComplete, optional = false, big = false, multiline = false }: TextFieldProps) {
  const shared = {
    id: field,
    name: field,
    className: `enquiry__input${big ? ' enquiry__input--big' : ''}`,
    value,
    maxLength,
    autoComplete,
    'aria-required': !optional,
    'aria-invalid': error !== undefined,
    'aria-describedby': error === undefined ? undefined : `${field}-error`,
    onChange: (event: { target: { value: string } }) => onChange(field, event.target.value),
  }
  return (
    <div className="enquiry__field">
      <label htmlFor={field} className="enquiry__label">
        {label}
        {optional && <span className="enquiry__optional"> (optional)</span>}
      </label>
      {multiline ? <textarea {...shared} rows={3} data-lenis-prevent /> : <input {...shared} type={type} />}
      {error && (
        <span id={`${field}-error`} className="enquiry__error">
          {error}
        </span>
      )}
    </div>
  )
}

interface ChipsProps {
  name: WebEnquiryField
  legend: string
  options: readonly { value: string; label: string }[]
  isPicked: (value: string) => boolean
  onPick: (value: string) => void
  multiple?: boolean
}

function Chips({ name, legend, options, isPicked, onPick, multiple = false }: ChipsProps) {
  return (
    <fieldset>
      <legend className="visually-hidden">{legend}</legend>
      <div className={`enquiry__chips enquiry__chips--${name}`}>
        {options.map((option) => (
          <label key={option.value} className="enquiry__chip">
            <input type={multiple ? 'checkbox' : 'radio'} name={name} value={option.value} checked={isPicked(option.value)} onChange={() => onPick(option.value)} />
            <span data-look={name === 'look' ? option.value : undefined}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The enquiry form, one question at a time beside a little website that builds itself from the answers. */
export function BuildForm() {
  const [{ draft, step }, setProgress] = useState(() => loadProgress(LAST_STEP))
  const [errors, setErrors] = useState<Partial<Record<WebEnquiryField, string>>>({})
  const [state, setState] = useState<SubmitState>('idle')
  const [trap, setTrap] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const scroll = useSmoothScroll()
  const sent = state === 'sent'
  const id = STEPS[step]
  const choice = START_CHOICES.find((option) => option.projectType === draft.projectType)

  useEffect(markPicked, [])

  // A new question starts at its heading, for the eye and for screen readers.
  useEffect(() => {
    if (!moved.current) return
    scroll.jumpTo(0)
    headingRef.current?.focus({ preventScroll: true })
  }, [step, sent, scroll])

  const save = (next: { draft: WebEnquiryDraft; step: number }) => {
    setProgress(next)
    saveProgress(next)
  }

  const update = (field: WebEnquiryField, value: string) => {
    save({ draft: { ...draft, [field]: value }, step })
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const goTo = (next: number) => {
    moved.current = true
    setErrors({})
    save({ draft, step: next })
  }

  const send = async (form: HTMLFormElement) => {
    const result = validateWebEnquiry(draft)
    if (!result.ok) {
      setErrors(result.errors)
      const first = Array.from(form.elements).find((element) => (element.getAttribute('name') ?? '') in result.errors)
      if (first instanceof HTMLElement) first.focus()
      return
    }
    // Bots fill the hidden field. A person whose browser filled it by accident still gets the email option.
    if (trap !== '') {
      setState('failed')
      return
    }
    setState('sending')
    try {
      await submitWebEnquiry(result.row, SUPABASE)
      forgetProgress()
      moved.current = true
      setState('sent')
    } catch (error) {
      console.error(error)
      setState('failed')
    }
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (state === 'sending') return
    if (id === 'type' && !choice) {
      setErrors({ projectType: 'Pick one to get started.' })
      form.querySelector<HTMLInputElement>('input[name=projectType]')?.focus()
      return
    }
    if (step < LAST_STEP) goTo(step + 1)
    else void send(form)
  }

  const startAgain = () => {
    moved.current = true
    setProgress({ draft: EMPTY_DRAFT, step: 0 })
    setState('idle')
  }

  const text = (field: WebEnquiryField, label: string, maxLength: number) => ({ field, label, maxLength, value: draft[field], error: errors[field], onChange: update })
  const skippable = OPTIONAL_ANSWERS[id]?.every((field) => draft[field].trim() === '') ?? false
  const sendLabel = state === 'sending' ? 'Sending…' : state === 'failed' ? 'Try again' : 'Send it'

  return (
    <div className="wrap build" data-step={sent ? 'sent' : id}>
      <div className="build__view">
        <SiteSketch draft={draft} progress={step / LAST_STEP} view={sent ? 'tour' : id === 'type' ? 'middle' : id === 'features' ? 'newest' : 'top'} />
        <p className="build__caption">
          <strong>{choice ? `${choice.title}: ${choice.price.replace('From', 'from').replace('Quoted', 'quoted')}` : 'Your website'}</strong>
          <span>Just a sketch for now.</span>
        </p>
      </div>

      {sent ? (
        <div className="build__question" role="status">
          <h1 ref={headingRef} tabIndex={-1} className="build__title">
            Thanks, <em>we’ve got it.</em>
          </h1>
          <p className="lead">
            We’ll read your answers and reply to <span className="build__email">{draft.email.trim()}</span>.
          </p>
          <div>
            <button type="button" className="btn btn--ghost" onClick={startAgain}>
              Start another
            </button>
          </div>
        </div>
      ) : (
        <form className="build__form" onSubmit={onSubmit} noValidate aria-label="Website enquiry">
          <div key={id} className="build__question">
            <p className="build__company">
              <WebIcon />A Web Company
            </p>
            <h1 ref={headingRef} tabIndex={-1} className="build__title">
              {QUESTIONS[id].title}
            </h1>
            <p className="lead">{QUESTIONS[id].help}</p>

            {id === 'type' && (
              <fieldset>
                <legend className="visually-hidden">What are we building?</legend>
                <div className="build__choices">
                  {START_CHOICES.map((option) => (
                    <label key={option.projectType} className="build__choice">
                      <input
                        type="radio"
                        name="projectType"
                        value={option.projectType}
                        checked={draft.projectType === option.projectType}
                        aria-describedby={errors.projectType ? 'projectType-error' : undefined}
                        onChange={() => update('projectType', option.projectType)}
                      />
                      <span>
                        <strong>{option.title}</strong>
                        <b>{option.price}</b>
                      </span>
                    </label>
                  ))}
                </div>
                {errors.projectType && (
                  <span id="projectType-error" className="enquiry__error" role="alert">
                    {errors.projectType}
                  </span>
                )}
                <Link href={`${ROUTE_PATHS.web}#pricing`} className="text-link">
                  See what each one includes
                </Link>
              </fieldset>
            )}
            {id === 'name' && (
              <>
                <TextField {...text('company', 'Business name', LIMITS.company)} autoComplete="organization" optional big />
                {draft.projectType === 'redesign' && (
                  <TextField {...text('currentSite', 'Your website now', LIMITS.currentSite)} type="url" autoComplete="url" optional />
                )}
              </>
            )}
            {id === 'look' && (
              <Chips name="look" legend="How should it feel?" options={LOOKS} isPicked={(value) => value === draft.look} onPick={(value) => update('look', value)} />
            )}
            {id === 'features' && (
              <Chips
                name="features"
                legend="What goes on it?"
                options={FEATURES}
                isPicked={(value) => pickedFeatures(draft).some((feature) => feature === value)}
                onPick={(value) => {
                  const feature = FEATURES.find((option) => option.value === value)
                  if (feature) update('features', toggleFeature(draft, feature.value))
                }}
                multiple
              />
            )}
            {id === 'timing' && (
              <>
                <Chips name="timeline" legend="When do you need it?" options={TIMELINES} isPicked={(value) => value === draft.timeline} onPick={(value) => update('timeline', value)} />
                <TextField {...text('notes', 'Anything else we should know?', LIMITS.notes)} optional multiline />
              </>
            )}
            {id === 'contact' && (
              <>
                <TextField {...text('name', 'Your name', LIMITS.name)} autoComplete="name" />
                <TextField {...text('email', 'Email', LIMITS.email)} type="email" autoComplete="email" />
                <TextField {...text('phone', 'Phone', LIMITS.phone)} type="tel" autoComplete="tel" optional />
                <p className="enquiry__note">
                  We only use this to reply to you.{' '}
                  <Link href={ROUTE_PATHS.privacy} className="plain-link">
                    Privacy
                  </Link>
                  . Or email{' '}
                  <a className="plain-link" href={`mailto:${EMAILS.form}`}>
                    {EMAILS.form}
                  </a>
                  .
                </p>
              </>
            )}
            <div className="enquiry__trap" aria-hidden="true">
              <label>
                Leave this empty
                <input type="text" name="leave_empty" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
              </label>
            </div>
            {state === 'failed' && id === 'contact' && <SendFailure draft={draft} />}
          </div>

          <div className="build__controls">
            <div className="build__progress">
              <span>
                Step {step + 1} of {STEPS.length}
              </span>
              <div className="build__bars" aria-hidden="true">
                {STEPS.map((item, index) => (
                  <i key={item} className={index <= step ? 'is-reached' : undefined} />
                ))}
              </div>
            </div>
            {step > 0 && (
              <button type="button" className="btn btn--ghost" aria-disabled={state === 'sending'} onClick={() => state !== 'sending' && goTo(step - 1)}>
                Back
              </button>
            )}
            <button type="submit" className="btn btn--gold" aria-disabled={state === 'sending'}>
              {step === LAST_STEP ? sendLabel : skippable ? 'Skip' : 'Next'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
