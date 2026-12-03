/** Original academy lockups for the sidebar header and collapsed rail. */
import type { ReactNode } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import lockupLight from './assets/xafa-lockup-light.png'
import lockupDark from './assets/xafa-lockup-dark.png'
import type { NS } from './locales.ts'
import css from './Brand.module.css'

/**
 * @param props - Accessible brand name.
 * @returns The original academy artwork for the active palette.
 */
export function XafaBrandMark({ t }: PropsLocale<typeof NS>): ReactNode {
  return <span className={css.mark}>
    <img className={css.light} src={lockupLight} alt={t('name')} draggable={false} />
    <img className={css.dark} src={lockupDark} alt={t('name')} draggable={false} />
  </span>
}

/** @returns No separate wordmark; the academy logo already includes its lettering. */
export function XafaBrandName(): null { return null }
