import type { GlobalStandardProps } from '@deepseek-ai/dsh-client-ui-slots/client'
import css from './DropOverlay.module.css'

/** Drop-overlay strings the owner resolves from its own locale namespace. */
export interface DropOverlayLabels {
  /** Headline inviting the drop, or naming why it is unavailable. */
  title: string
  /** Limits line under the title; shown only while drops are accepted. */
  desc?: string | undefined
}

/**
 * Announce a file drag without intercepting the owner's document-level drag events.
 * @param props.disabled - whether drops are refused; hides the limits line.
 * @param props.labels - localized title and optional limits.
 * @param props.Portal - portal into the application document's body.
 * @returns the full-viewport overlay.
 */
export function DropOverlay({ disabled, labels, Portal }: {
  disabled: boolean
  labels: DropOverlayLabels
  Portal: ReturnType<GlobalStandardProps['useDocumentPortal']>
}) {
  return <Portal>
    <div className={css.mask} role="status">
      <div className={css.wrap}>
        <svg className={css.illustration} viewBox="0 0 115 84" fill="none" aria-hidden="true" data-blocked={disabled || undefined}>
          <path d="m14 54 43-23 43 23-43 23z" fill="currentColor" opacity=".1" />
          <path d="m28 55 29 15 30-15" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M40 11h24l12 12v32L58 65l-18-9z" fill="var(--dsw-alias-markdown-code-block)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M64 11v12h12" fill="var(--dsw-static-blue-400)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {disabled ? <><circle cx="57.5" cy="40" r="9" /><path d="m51 33.5 13 13" /></> : <path d="M57.5 50V32m-7 7 7-7 7 7" />}
          </g>
        </svg>
        <div className={css.title}>{labels.title}</div>
        {!disabled && labels.desc !== undefined && <div className={css.desc}>{labels.desc}</div>}
      </div>
    </div>
  </Portal>
}
