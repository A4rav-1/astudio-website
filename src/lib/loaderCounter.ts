import { clamp } from './math'

/** Opening count: a whole percentage padded to three digits ("007", "100"). */
export function formatCounter(value: number): string {
  return String(Math.round(clamp(value, 0, 100))).padStart(3, '0')
}
