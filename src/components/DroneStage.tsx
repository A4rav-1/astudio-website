import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { DRONE_CALLOUTS, DRONE_STEPS } from '../content'
import { useInView } from '../hooks/useInView'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useRenderQuality } from '../hooks/useRenderQuality'
import { useWebGLSupport } from '../hooks/useWebGLSupport'
import { stepIndexAt, STEP_STOPS } from '../lib/droneTimeline'
import { clamp } from '../lib/math'
import { useSmoothScroll } from '../providers/smoothScrollContext'
import { CanvasBoundary } from './CanvasBoundary'
import { MotionButton } from './MotionButton'
import './DroneStage.css'

const DroneCanvas = lazy(() => import('../scenes/drone/DroneCanvas').then((module) => ({ default: module.DroneCanvas })))
const LAST_STEP = DRONE_STEPS.length - 1

/** Pictures of the same drone, for browsers that can't run the 3D one and while it loads. */
function DroneStills({ step }: { step: number }) {
  return (
    <div className="drone__stills" role="img" aria-label="The folding drone">
      <img src={`${import.meta.env.BASE_URL}drone/step-${step + 1}.webp`} alt="" width={1440} height={810} />
    </div>
  )
}

function StepButton({ direction, disabled, onClick }: { direction: 'Previous' | 'Next'; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="drone__step-button" aria-label={`${direction} step`} aria-disabled={disabled} onClick={onClick}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={direction === 'Previous' ? 'M12.5 4 L6.5 10 L12.5 16' : 'M7.5 4 L13.5 10 L7.5 16'} />
      </svg>
    </button>
  )
}

/** The 3D drone. It unfolds as the page scrolls past, or one step at a time with the buttons. */
export function DroneStage() {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)
  const calloutElements = useRef<(HTMLElement | null)[]>([])
  const [step, setStep] = useState(0)
  const still = useReducedMotion()
  const quality = useRenderQuality()
  const webGL = useWebGLSupport()
  const inView = useInView(stageRef, '120px')
  const scroll = useSmoothScroll()

  const scrollLength = () => (trackRef.current?.offsetHeight ?? 0) - (stageRef.current?.offsetHeight ?? 0)

  useEffect(() => {
    if (still) return
    const follow = () => {
      const track = trackRef.current
      const length = scrollLength()
      if (!track || length <= 0) return
      progressRef.current = clamp(-track.getBoundingClientRect().top / length, 0, 1)
      setStep(stepIndexAt(progressRef.current))
    }
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
    }
  }, [still])

  useEffect(() => {
    if (still) progressRef.current = STEP_STOPS[step]
  }, [still, step])

  const goTo = (next: number) => {
    const target = clamp(next, 0, LAST_STEP)
    const track = trackRef.current
    if (still || !track) setStep(target)
    else scroll.scrollTo(track.getBoundingClientRect().top + window.scrollY + STEP_STOPS[target] * scrollLength())
  }

  const stills = <DroneStills step={step} />
  return (
    <div ref={trackRef} className="drone__track">
      <div ref={stageRef} className="drone__stage">
        <div className="drone__view">
          {webGL ? (
            <CanvasBoundary label="Drone scene" fallback={stills}>
              <Suspense fallback={stills}>
                <DroneCanvas
                  progressRef={progressRef}
                  calloutElements={calloutElements}
                  quality={quality}
                  active={inView}
                  heldStep={still ? step : null}
                />
              </Suspense>
            </CanvasBoundary>
          ) : (
            stills
          )}
          <div className="drone__callouts" aria-hidden="true">
            {DRONE_CALLOUTS.map((callout, index) => (
              <div
                key={callout.id}
                className="callout"
                ref={(element) => {
                  calloutElements.current[index] = element
                }}
              >
                <span className="callout__dot" />
                <span className="callout__line" />
                <span className="callout__label">{callout.label}</span>
              </div>
            ))}
          </div>
        </div>
        <MotionButton className="motion--top" />
        <div className="wrap drone__panel-wrap">
          <div className="drone__panel">
            <div className="drone__step" aria-live="polite">
              <span className="drone__count">
                Step {step + 1} of {DRONE_STEPS.length}
              </span>
              <strong className="drone__step-title">{DRONE_STEPS[step].title}</strong>
              <span className="drone__step-body">{DRONE_STEPS[step].body}</span>
            </div>
            <div className="drone__controls">
              <StepButton direction="Previous" disabled={step === 0} onClick={() => goTo(step - 1)} />
              <div className="drone__bars" aria-hidden="true">
                {DRONE_STEPS.map((item, index) => (
                  <span key={item.title} className={index <= step ? 'is-reached' : undefined} />
                ))}
              </div>
              <StepButton direction="Next" disabled={step === LAST_STEP} onClick={() => goTo(step + 1)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
