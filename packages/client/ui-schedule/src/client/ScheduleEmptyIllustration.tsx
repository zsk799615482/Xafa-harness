/** A folded calendar above an ice-blue light pool. */
import { useId } from 'react'

/**
 * @param props - layout class for the decorative empty-state artwork.
 * @returns the calendar illustration, hidden from assistive technology.
 */
export function ScheduleEmptyIllustration({ className }: { readonly className?: string | undefined }) {
  const glow = useId()
  return <svg className={className} width="170" height="170" viewBox="0 0 170 170" fill="none" aria-hidden="true" focusable="false">
    <defs><radialGradient id={glow}><stop stopColor="var(--dsw-alias-illustration-detail)" stopOpacity=".54" />
      <stop offset="1" stopColor="var(--dsw-alias-illustration-detail)" stopOpacity="0" /></radialGradient></defs>
    <ellipse cx="86" cy="118" rx="79" ry="39" fill={`url(#${glow})`} />
    <g strokeLinejoin="round" strokeLinecap="round" stroke="var(--dsw-alias-state-business-primary)" strokeWidth="1.5">
      <path d="m26 107 51-77 44 22 24 65-51 20Z" fill="var(--dsw-alias-illustration-inset)" />
      <path d="m77 30 44 22-27 85-68-30Z" fill="var(--dsw-alias-illustration-surface)" />
      <path d="m121 52 24 65-51 20Z" fill="var(--dsw-alias-illustration-detail)" fillOpacity=".6" />
      <path d="m66 47 49 23M65 64l15 7m7 3 15 7M55 81l15 7m7 3 15 7M45 98l15 7" />
      <path d="m87 27-6 15m22-7-6 15M129 91l6 22-26 11" />
    </g>
  </svg>
}
