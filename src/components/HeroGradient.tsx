import { lazy, Suspense, useRef, useState } from 'react'
import { GRADIENTS, type GradientId } from '../content'
import { useIdleStart } from '../hooks/useIdleStart'
import { useInView } from '../hooks/useInView'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useRenderQuality } from '../hooks/useRenderQuality'
import { useWebGLSupport } from '../hooks/useWebGLSupport'
import { CanvasBoundary } from './CanvasBoundary'

const GradientBackground = lazy(() => import('./GradientBackground').then((module) => ({ default: module.GradientBackground })))

/**
 * The moving gradient behind an opening screen. A small still of the same gradient shows
 * at once, and the live one fades in over it when the page is ready, so nothing waits for it.
 */
export function HeroGradient({ id }: { id: GradientId }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const quality = useRenderQuality()
  const inView = useInView(rootRef, '160px')
  const started = useIdleStart(useWebGLSupport() && !still)
  const [drawn, setDrawn] = useState(false)

  return (
    <div ref={rootRef} className={`gradient gradient--${id}`} aria-hidden="true">
      {started && (
        <div className={`gradient__live${drawn ? ' is-drawn' : ''}`}>
          <CanvasBoundary label="Hero gradient" fallback={null}>
            <Suspense fallback={null}>
              <GradientBackground
                pixelDensity={quality.gradientPixelDensity}
                colors={GRADIENTS[id]}
                paused={still || !inView}
                onFirstFrame={() => setDrawn(true)}
              />
            </Suspense>
          </CanvasBoundary>
        </div>
      )}
      <div className="gradient__veil" />
    </div>
  )
}
