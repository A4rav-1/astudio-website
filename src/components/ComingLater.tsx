import { COMING_LATER } from '../content'

export function ComingLater({ className = '' }: { className?: string }) {
  return <span className={`pill ${className}`}>{COMING_LATER}</span>
}
