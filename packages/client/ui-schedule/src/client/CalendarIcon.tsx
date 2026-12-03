/** Calendar glyph for the date row's picker trigger. */
import type { ReactNode } from 'react'

/** Inputs of the calendar glyph, matching the product icon set's props. */
export interface CalendarIconProps {
  /** Extra class for layout placement; color rides currentColor. */
  readonly className?: string | undefined
}

/**
 * Draw the 14px calendar outline the Date row's trigger carries.
 *
 * @param props - extra class for layout placement.
 * @returns the decorative glyph.
 */
export function IconCalendarOutlineRegular({ className }: CalendarIconProps): ReactNode {
  return (
    <svg
      width="14"
      height="14"
      className={className}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h10v7l-2.5 2.5H2Zm7 9.5V10h3M2 6h10M4.5 1.5V4M9.5 1.5V4" stroke="currentColor" />
    </svg>
  )
}
