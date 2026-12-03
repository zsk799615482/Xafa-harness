import type { ReactNode } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import universityLight from './assets/xafa-university-light.png'
import universityDark from './assets/xafa-university-dark.png'
import lockupLight from './assets/xafa-lockup-light.png'
import lockupDark from './assets/xafa-lockup-dark.png'
import css from './HeroBrand.module.css'

/** @returns The original school and academy marks in reading order. */
export function HeroBrand(): ReactNode {
  return (
    <span className={css.logos} data-xafa-hero-brand="" data-xafa-logos="" aria-hidden="true">
      <img className={`${css.logo} ${css.light}`} src={universityLight} alt="" draggable={false} />
      <img className={`${css.logo} ${css.dark}`} src={universityDark} alt="" draggable={false} />
      <span className={css.divider} />
      <img className={`${css.logo} ${css.light}`} src={lockupLight} alt="" draggable={false} />
      <img className={`${css.logo} ${css.dark}`} src={lockupDark} alt="" draggable={false} />
    </span>
  )
}

/**
 * @param props - Common product-name dictionary.
 * @returns The academy workspace heading.
 */
export function HomeTitle({ t }: PropsLocale<'common'>): ReactNode {
  return <h1 className={css.title}>{t('brand.xafaFullName')}</h1>
}
