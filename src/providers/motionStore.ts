import { MOTION_STORAGE_KEY, parseMotionChoice, resolveMotion, type MotionSetting } from '../lib/motionSetting'

const listeners = new Set<() => void>()
const deviceSetting = window.matchMedia('(prefers-reduced-motion: reduce)')

function readChoice(): MotionSetting | null {
  try {
    return parseMotionChoice(window.localStorage.getItem(MOTION_STORAGE_KEY))
  } catch {
    return null // Storage is blocked, so follow the device.
  }
}

let choice = readChoice()
let current = resolveMotion(choice, deviceSetting.matches)

function update(): void {
  current = resolveMotion(choice, deviceSetting.matches)
  document.documentElement.dataset.motion = current
  for (const listener of listeners) listener()
}

update()
deviceSetting.addEventListener('change', update)

export function getMotionSetting(): MotionSetting {
  return current
}

export function subscribeMotionSetting(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setMotionSetting(setting: MotionSetting): void {
  choice = setting
  update()
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, setting)
  } catch {
    // The choice still applies until the page reloads.
  }
}
