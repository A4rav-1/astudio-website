import { describe, expect, it } from 'vitest'
import { selectRenderQuality } from './renderQuality'

describe('selectRenderQuality', () => {
  it('uses the high tier on capable desktops with DPR capped at 2', () => {
    const quality = selectRenderQuality({ viewportWidth: 1440, devicePixelRatio: 3, hardwareConcurrency: 12 })
    expect(quality.tier).toBe('high')
    expect(quality.maxDpr).toBe(2)
  })

  it('drops to the low tier on phones and low-core devices', () => {
    const phone = selectRenderQuality({ viewportWidth: 375, devicePixelRatio: 3, hardwareConcurrency: 8 })
    expect(phone.tier).toBe('low')
    expect(phone.maxDpr).toBe(1.5)
    const lowCore = selectRenderQuality({ viewportWidth: 1440, devicePixelRatio: 1, hardwareConcurrency: 4 })
    expect(lowCore.tier).toBe('low')
    expect(lowCore.maxDpr).toBe(1)
  })
})
