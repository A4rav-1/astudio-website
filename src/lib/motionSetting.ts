/**
 * Whether the site's moving parts run. Until someone presses the button, the site follows
 * the device's own reduced-motion setting; after that, their choice is remembered.
 */
export type MotionSetting = 'full' | 'reduced'

export const MOTION_STORAGE_KEY = 'astudio-motion'

export function parseMotionChoice(stored: string | null): MotionSetting | null {
  return stored === 'reduced' || stored === 'full' ? stored : null
}

export function resolveMotion(choice: MotionSetting | null, deviceReduces: boolean): MotionSetting {
  return choice ?? (deviceReduces ? 'reduced' : 'full')
}
