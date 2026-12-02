/**
 * Appearance preference row registered into the General section item slot
 * (figma 501:30012 'Frame 2117131228'): title + three preference cubes, then
 * the four intensity chips of the light field painted behind the frame.
 * Registered by this package — the theme feature owns its own settings
 * surface. Selection follows the persisted value, never the resolved active
 * theme.
 */
import clsx from 'clsx'
import {
  IconDarkOutlineMedium, IconFollowsystemOutlineMedium, IconLightOutlineMedium,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { LightfieldLevel, ThemePreference } from '../theme-settings.ts'
import type { ThemeKey } from './locales.ts'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type { createAppearanceRowStore } from './settings-store.ts'
import css from './AppearanceRow.module.css'

/** Injected business face: the preference and light-field writes (t rides the standard locale seat). */
export interface AppearanceRowInjected {
  /** Switch the theme preference. */
  setTheme: (id: ThemePreference) => void
  /** Switch the light-field intensity. */
  setLightfield: (level: LightfieldLevel) => void
}

/** Full component props: runtime share + store share + locale seat + injected face. */
export type AppearanceRowComponentProps =
  PropsRuntime<'settings.general.item'> & PropsStore<ReturnType<typeof createAppearanceRowStore>>
  & PropsLocale<'settings.theme'> & AppearanceRowInjected

/** Cube order and icons (figma 501:30015-30017: Light, Dark, System). */
const CUBES: readonly { id: ThemePreference; labelKey: ThemeKey; Icon: typeof IconLightOutlineMedium }[] = [
  { id: 'light', labelKey: 'appearance.light', Icon: IconLightOutlineMedium },
  { id: 'dark', labelKey: 'appearance.dark', Icon: IconDarkOutlineMedium },
  { id: 'system', labelKey: 'appearance.system', Icon: IconFollowsystemOutlineMedium },
]

/** Light-field chips, weakest first (the persisted order of {@link LIGHTFIELD_LEVELS}). */
const LEVELS: readonly { id: LightfieldLevel; labelKey: ThemeKey }[] = [
  { id: 'off', labelKey: 'lightfield.off' },
  { id: 'soft', labelKey: 'lightfield.soft' },
  { id: 'standard', labelKey: 'lightfield.standard' },
  { id: 'strong', labelKey: 'lightfield.strong' },
]

/**
 * Render the Appearance row.
 * @param props - composed slot props.
 * @returns the row element tree.
 */
export function AppearanceRow({ t, setTheme, setLightfield, useStore }: AppearanceRowComponentProps) {
  const preference = useStore(s => s.preference)
  const lightfield = useStore(s => s.lightfield)
  return (
    <>
      <div className={css.group}>
        <div className={css.title}>{t('appearance.title')}</div>
        <div className={css.cubeRow}>
          {CUBES.map(({ id, labelKey, Icon }) => (
            <button
              key={id}
              type="button"
              className={clsx(css.themeCube, preference === id && css.selected)}
              aria-pressed={preference === id}
              onClick={() => { setTheme(id) }}
            >
              <Icon />
              {t(labelKey)}
            </button>
          ))}
        </div>
      </div>
      <div className={css.group}>
        <div className={css.title}>{t('lightfield.title')}</div>
        <div className={css.levelRow}>
          {LEVELS.map(({ id, labelKey }) => (
            <button
              key={id}
              type="button"
              className={clsx(css.levelChip, lightfield === id && css.selected)}
              aria-pressed={lightfield === id}
              onClick={() => { setLightfield(id) }}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
