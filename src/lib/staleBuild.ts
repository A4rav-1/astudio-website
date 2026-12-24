const RELOADED_AT_KEY = 'astudio:reloaded-at'
const RETRY_AFTER_MS = 60_000

/** A second failure soon after a reload means reloading does not help, so the fallbacks should show instead. */
export function shouldReload(lastReloadAt: number | null, now: number): boolean {
  return lastReloadAt === null || now - lastReloadAt > RETRY_AFTER_MS
}

/**
 * A tab left open across a deploy asks for files the new build has replaced, which used to
 * swap the drone for its fallback logo. Reload once to pick up the new build.
 */
export function reloadOnStaleBuild(): void {
  window.addEventListener('vite:preloadError', () => {
    try {
      const stored = sessionStorage.getItem(RELOADED_AT_KEY)
      if (!shouldReload(stored === null ? null : Number(stored), Date.now())) return
      sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()))
    } catch {
      return // Without storage there is no way to stop a reload loop.
    }
    window.location.reload()
  })
}
