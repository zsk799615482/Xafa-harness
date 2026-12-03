/**
 * Home frame layer: one large glass pane behind the hero content, over the app backdrop. Three refraction levels:
 * `true` displaces and splits the backdrop through an SVG filter, `lite` blurs it, and `off` paints an opaque fill
 * under reduced transparency or a theme that turns refraction off. The pane never moves with scrolling, so the
 * filter is not recomputed while the home scrolls.
 */
import { useEffect, useState, type ReactNode } from 'react'
import type { HeroFrameOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import css from './HeroGlass.module.css'

/** Refraction level of the pane. */
export type RefractionLevel = 'true' | 'lite' | 'off'

/** Document id of the refraction filter; one home is shown at a time, so one fixed id suffices. */
export const REFRACT_FILTER_ID = 'xafa-hero-refract'

/** Frame owner state and the wrapped scroll body. */
export type HeroGlassProps = HeroFrameOwnerProps & { children: ReactNode }

/**
 * Pick the refraction level for the current environment.
 * @returns `off` under reduced transparency or `--dsw-material-refract: false`; `true` on Chromium with more than
 * four logical cores; otherwise `lite`.
 */
export function resolveRefraction(): RefractionLevel {
  if (typeof matchMedia !== 'function') return 'lite'
  if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return 'off'
  if (getComputedStyle(document.body).getPropertyValue('--dsw-material-refract').trim() === 'false') return 'off'
  // Only Chromium renders SVG filter references in backdrop-filter; `userAgentData` is a Chromium-only API.
  const chromium = 'userAgentData' in navigator
  return chromium && navigator.hardwareConcurrency > 4 ? 'true' : 'lite'
}

/**
 * The pane and its filter definition.
 * @returns the filter's SVG and the pane.
 */
function GlassPane(): ReactNode {
  const [level, setLevel] = useState<RefractionLevel>(resolveRefraction)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const query = matchMedia('(prefers-reduced-transparency: reduce)')
    const update = (): void => { setLevel(resolveRefraction()) }
    query.addEventListener('change', update)
    return () => { query.removeEventListener('change', update) }
  }, [])
  return (
    <>
      <svg className={css.defs} aria-hidden="true" focusable="false">
        <filter id={REFRACT_FILTER_ID} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves={2} seed={11} result="noise" />
          <feGaussianBlur in="noise" stdDeviation={3} result="field" />
          <feDisplacementMap in="SourceGraphic" in2="field" scale={42} xChannelSelector="R" yChannelSelector="G" result="red" />
          <feDisplacementMap in="SourceGraphic" in2="field" scale={36} xChannelSelector="R" yChannelSelector="G" result="green" />
          <feDisplacementMap in="SourceGraphic" in2="field" scale={30} xChannelSelector="R" yChannelSelector="G" result="blue" />
          <feColorMatrix in="red" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="redOnly" />
          <feColorMatrix in="green" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="greenOnly" />
          <feColorMatrix in="blue" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blueOnly" />
          <feBlend in="redOnly" in2="greenOnly" mode="screen" result="redGreen" />
          <feBlend in="redGreen" in2="blueOnly" mode="screen" />
        </filter>
      </svg>
      <div className={css.pane} data-hero-glass={level} aria-hidden="true" />
    </>
  )
}

/**
 * Wrap the Conversation scroll body; while the home is shown, paint the glass pane below the Conversation content.
 * @param props - the home state and the wrapped scroll body.
 * @returns a layout-neutral frame around the children.
 */
export function HeroGlass({ hero, children }: HeroGlassProps): ReactNode {
  return (
    <div className={css.layer}>
      {hero && <GlassPane />}
      {children}
    </div>
  )
}
