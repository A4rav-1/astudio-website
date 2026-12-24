/** Whether the opening countdown has finished. Heavy 3D waits for it, so the count stays smooth. */
let opened = false
const listeners = new Set<() => void>()

export function isOpened(): boolean {
  return opened
}

export function markOpened(): void {
  opened = true
  for (const listener of listeners) listener()
}

export function subscribeOpened(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
