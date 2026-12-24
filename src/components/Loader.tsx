import { useEffect, useRef, useState } from 'react'
import { LOADER } from '../content'
import { easeInOutCubic } from '../lib/easing'
import { formatCounter } from '../lib/loaderCounter'
import { getMotionSetting } from '../providers/motionStore'
import { BrandMark } from './BrandMark'
import './Loader.css'

const PANEL_COUNT = 5
const COUNT_MS = 2400
/** From the count finishing to the last panel being off screen. Matches the timings in Loader.css. */
const LEAVE_MS = 2130
/** Longest to hold the count at 100 for a slow font. */
const FONT_WAIT_MS = 1500
/** With reduced motion the screen just shows for a moment and fades. */
const STILL_HOLD_MS = 300
const STILL_FADE_MS = 400

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** The opening screen: counts to 100 while the logo draws itself, then lifts away. Plays each time the site loads. */
export function Loader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const [still] = useState(() => getMotionSetting() === 'reduced')
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const counter = counterRef.current
    if (!counter || still) return
    const frame = { id: 0 }
    const start = performance.now()
    const count = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / COUNT_MS))
      counter.textContent = formatCounter(easeInOutCubic(progress) * 100)
      if (progress < 1) frame.id = requestAnimationFrame(count)
    }
    frame.id = requestAnimationFrame(count)
    return () => cancelAnimationFrame(frame.id)
  }, [still])

  useEffect(() => {
    let stopped = false
    const run = async () => {
      await wait(still ? STILL_HOLD_MS : COUNT_MS)
      if (!still) await Promise.race([document.fonts.ready, wait(FONT_WAIT_MS)])
      if (stopped) return
      setLeaving(true)
      await wait(still ? STILL_FADE_MS : LEAVE_MS)
      if (!stopped) onDone()
    }
    void run()

    return () => {
      stopped = true
    }
  }, [still, onDone])

  // The page behind must not scroll while it is covered.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const hold = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    root.addEventListener('wheel', hold, { passive: false })
    root.addEventListener('touchmove', hold, { passive: false })
    return () => {
      root.removeEventListener('wheel', hold)
      root.removeEventListener('touchmove', hold)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={`loader${still ? ' loader--still' : ''}${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-label={`Loading ${LOADER.wordmark}`}
    >
      <div className="loader__panels" aria-hidden="true">
        {Array.from({ length: PANEL_COUNT }, (_, index) => (
          <span key={index} className="loader__panel" style={{ animationDelay: `${700 + index * 70}ms` }} />
        ))}
      </div>
      <div className="loader__content" aria-hidden="true">
        <div className="loader__brand">
          <BrandMark className="loader__mark" />
          <p className="loader__wordmark">
            {Array.from(LOADER.wordmark, (char, index) => (
              <span key={index} className="loader__char-mask">
                <span className="loader__char" style={{ animationDelay: `${1100 + index * 40}ms` }}>
                  {char === ' ' ? '\u00a0' : char}
                </span>
              </span>
            ))}
          </p>
        </div>
        <span ref={counterRef} className="loader__counter">
          {still ? '100' : '000'}
        </span>
        <p className="loader__meta loader__meta--left">{LOADER.left}</p>
        <p className="loader__meta loader__meta--right">{LOADER.right}</p>
      </div>
    </div>
  )
}
