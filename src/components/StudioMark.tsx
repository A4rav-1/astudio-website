import { lazy, Suspense, useRef, useState } from 'react'
import { useIdleStart } from '../hooks/useIdleStart'
import { useInView } from '../hooks/useInView'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useRenderQuality } from '../hooks/useRenderQuality'
import { useWebGLSupport } from '../hooks/useWebGLSupport'
import { CanvasBoundary } from './CanvasBoundary'

const MarkCanvas = lazy(() => import('../scenes/mark/MarkCanvas').then((module) => ({ default: module.MarkCanvas })))

/** The 3D logo on the home page. A picture of it shows first, and stays when motion is off or 3D is blocked. */
export function StudioMark() {
  const rootRef = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const quality = useRenderQuality()
  const inView = useInView(rootRef, '80px')
  const started = useIdleStart(useWebGLSupport() && !still)
  const [drawn, setDrawn] = useState(false)

  return (
    <div ref={rootRef} className="studio-mark" aria-hidden="true">
      {!drawn && <img src={`${import.meta.env.BASE_URL}marks/studio.webp`} alt="" width={1000} height={1000} />}
      {started && (
        <CanvasBoundary label="3D logo" fallback={null}>
          <Suspense fallback={null}>
            <MarkCanvas quality={quality} paused={still || !inView} onFirstFrame={() => setDrawn(true)} />
          </Suspense>
        </CanvasBoundary>
      )}
    </div>
  )
}
