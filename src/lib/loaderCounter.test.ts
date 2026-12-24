import { describe, expect, it } from 'vitest'
import { formatCounter } from './loaderCounter'

describe('formatCounter', () => {
  it('pads to three digits', () => {
    expect([0, 7.4, 42.6, 100].map(formatCounter)).toEqual(['000', '007', '043', '100'])
  })

  it('stays between 000 and 100', () => {
    expect([-5, 140].map(formatCounter)).toEqual(['000', '100'])
  })
})
