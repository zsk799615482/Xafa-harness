/** Faceted artwork for the file and browser guide entries. */
import type { IconProps } from './icons/props.ts'

/**
 * @param props - ornamental dimensions and layout class.
 * @returns the browser guide's faceted globe.
 */
export function GuideArtworkBrowser({ size = 36, className }: IconProps) {
  return <svg width={size} height={size} className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <path d="m18 3 13 8v14l-13 8-13-8V11Z" fill="var(--dsw-alias-illustration-detail)" opacity=".28" />
    <g stroke="var(--dsw-alias-state-business-primary)" strokeWidth="1.5" strokeLinejoin="round">
      <path d="m18 5 11 6.5v13L18 31 7 24.5v-13Z" /><path d="m18 5 5 13-5 13-5-13Zm-10 8 10 5 10-5M8 23l10-5 10 5" />
    </g>
  </svg>
}

/**
 * @param props - ornamental dimensions and layout class.
 * @returns the file guide's folded folio.
 */
export function GuideArtworkFiles({ size = 36, className }: IconProps) {
  return <svg width={size} height={size} className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <g stroke="var(--dsw-alias-state-business-primary)" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M4.5 26V8l8-1 4 4 12-1v6" />
      <path d="m4.5 26 4-10 23-3-5 13-22 3Z" fill="var(--dsw-alias-illustration-detail)" fillOpacity=".42" />
      <path d="m9 16 9 7 13-10M18 23l8 3" opacity=".65" />
    </g>
  </svg>
}
