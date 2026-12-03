import clsx from 'clsx'
import type { ReactNode } from 'react'
import { CODE_FILE_ARTWORK } from './code-file-icon-artwork.ts'
import type { CodeFileType } from './code-file-types.ts'
import type { IconProps } from './icons/props.ts'
import css from './FileTypeIcon.module.css'

/**
 * Render an original code-file mark inside the clipped-corner file frame.
 * @param props - Resolved language or configuration category, display size and placement class.
 * @returns A decorative two-tone icon independent of the theme's product sprite.
 */
export function CodeFileIcon({ type, size = 20, className }: IconProps & { readonly type: CodeFileType }): ReactNode {
  return (
    <svg width={size} height={size} className={clsx(css.icon, className)} data-file-type={type} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path className={css.frame} d="M3.2 2.2h10l3.6 3.6v11.1q0 .9-.9.9H4.1q-.9 0-.9-.9Z" />
      <path d={CODE_FILE_ARTWORK[type]} />
    </svg>
  )
}
