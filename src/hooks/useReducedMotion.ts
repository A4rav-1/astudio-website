import { useSyncExternalStore } from 'react'
import { getMotionSetting, subscribeMotionSetting } from '../providers/motionStore'

/** True when the device asks for less motion or the visitor has pressed "Pause motion". */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotionSetting, getMotionSetting) === 'reduced'
}
