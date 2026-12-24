import { useEffect, useState, useSyncExternalStore } from 'react'
import { isOpened, subscribeOpened } from '../providers/openingStore'

/** Longest to wait for a quiet moment before starting anyway. */
const IDLE_TIMEOUT_MS = 1500

function whenIdle(run: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS })
    return () => window.cancelIdleCallback(id)
  }
  const id = setTimeout(run, 300)
  return () => clearTimeout(id)
}

/** Turns true once the countdown is over and the page has a quiet moment, so heavy 3D never holds up the first screen. Stays true after that. */
export function useIdleStart(allowed: boolean): boolean {
  const [started, setStarted] = useState(false)
  const opened = useSyncExternalStore(subscribeOpened, isOpened)
  useEffect(() => {
    if (!allowed || !opened || started) return
    return whenIdle(() => setStarted(true))
  }, [allowed, opened, started])
  return started
}
