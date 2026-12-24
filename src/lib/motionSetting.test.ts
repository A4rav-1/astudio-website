import { describe, expect, it } from 'vitest'
import { parseMotionChoice, resolveMotion } from './motionSetting'

describe('parseMotionChoice', () => {
  it('reads a saved choice and ignores anything else', () => {
    expect(parseMotionChoice('reduced')).toBe('reduced')
    expect(parseMotionChoice('full')).toBe('full')
    expect(parseMotionChoice(null)).toBeNull()
    expect(parseMotionChoice('off')).toBeNull()
  })
})

describe('resolveMotion', () => {
  it('follows the device until someone chooses', () => {
    expect(resolveMotion(null, true)).toBe('reduced')
    expect(resolveMotion(null, false)).toBe('full')
  })

  it('lets a choice win over the device', () => {
    expect(resolveMotion('full', true)).toBe('full')
    expect(resolveMotion('reduced', false)).toBe('reduced')
  })
})
