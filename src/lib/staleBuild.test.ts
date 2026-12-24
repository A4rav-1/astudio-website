import { describe, expect, it } from 'vitest'
import { shouldReload } from './staleBuild'

describe('shouldReload', () => {
  it('reloads on the first failure', () => {
    expect(shouldReload(null, 1_000)).toBe(true)
  })

  it('does not loop when a reload has just happened', () => {
    expect(shouldReload(1_000, 5_000)).toBe(false)
  })

  it('reloads again for a later deploy', () => {
    expect(shouldReload(1_000, 200_000)).toBe(true)
  })
})
