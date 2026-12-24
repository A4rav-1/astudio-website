import { useReducedMotion } from '../hooks/useReducedMotion'
import { setMotionSetting } from '../providers/motionStore'

/** Stops and starts the moving backgrounds and banners. The label is always read out; phones show only the icon. */
export function MotionButton({ className = '' }: { className?: string }) {
  const still = useReducedMotion()
  const label = still ? 'Play motion' : 'Pause motion'
  return (
    <div className={`wrap motion ${className}`}>
      <button type="button" className="motion__button" aria-label={label} onClick={() => setMotionSetting(still ? 'full' : 'reduced')}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d={still ? 'M4 2.5 L13.5 8 L4 13.5 Z' : 'M3.5 2.5 H6.5 V13.5 H3.5 Z M9.5 2.5 H12.5 V13.5 H9.5 Z'} />
        </svg>
        <span className="motion__label">{label}</span>
      </button>
    </div>
  )
}
