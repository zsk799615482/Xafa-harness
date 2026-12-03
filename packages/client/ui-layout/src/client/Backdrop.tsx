/**
 * Whole-frame background: the drifting glass-shard field (design spec §8.5,
 * R59) painted into one canvas behind every column. The component owns the
 * renderer lifecycle — sizing, the four light-field intensities, theme
 * light/dark, pointer parallax, visibility pausing, and the reduced-motion
 * single frame — and reports whether the live field is up so the frame can
 * hide the static light-field fallback underneath it.
 *
 * The layer stands down to that CSS fallback whenever the animated field
 * cannot run: Canvas 2D unavailable, the renderer failing to construct, the
 * intensity at `off`, or `prefers-reduced-transparency`. It never leaves a
 * hole — the fallback is already painted by AppFrame.module.css.
 */
import { useEffect, useRef, useState } from 'react'
import { SHARD_BACKDROP_OPTIONS, ShardBackdrop } from './backdrop-shards.ts'
import css from './Backdrop.module.css'

/** Intensity step read from `body[data-lightfield]`; `off` keeps the CSS fallback. */
const LEVEL_SCALE = { off: 0, soft: 0.55, standard: 0.8, strong: 1 } as const

type Level = keyof typeof LEVEL_SCALE

/** Read the light-field intensity the theme presenter publishes on the body. */
function readLevel(): Level {
  const value = document.body.dataset.lightfield
  return value === 'soft' || value === 'standard' || value === 'strong' ? value : 'off'
}

/**
 * Density of the shard field, 0–1. The material sheet publishes it as
 * `--dsw-backdrop-level` under every intensity block, so the four-level switch
 * and the reduced-transparency degradation stay in one place; {@link LEVEL_SCALE}
 * answers for a page that loads without that sheet.
 */
function readStrength(): number {
  const declared = getComputedStyle(document.body).getPropertyValue('--dsw-backdrop-level').trim()
  const parsed = Number(declared)
  return declared !== '' && Number.isFinite(parsed)
    ? Math.min(1, Math.max(0, parsed))
    : LEVEL_SCALE[readLevel()]
}

/** Whether the animated field may run: intensity above `off` and no transparency opt-out. */
function wantsMotion(reducedMotion: MediaQueryList, reducedTransparency: MediaQueryList): boolean {
  return !reducedMotion.matches && !reducedTransparency.matches && readStrength() > 0
}

/** Whether the resolved palette is the dark one. */
function readDark(): boolean {
  return document.body.hasAttribute('data-ds-dark-theme')
}

/** Props for {@link Backdrop}. */
export interface BackdropProps {
  /** Receives `live` while the animated field paints, `fallback` while it stands down. */
  onStatus?: (status: 'live' | 'fallback') => void
}

/**
 * Animated shard backdrop for the app frame.
 * @param props - optional status callback for the frame's fallback switch.
 * @returns the backdrop canvas and its vignette.
 */
export function Backdrop({ onStatus }: BackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  // The callback identity must not restart the renderer; the ref keeps the
  // effect free of a dependency that changes on every parent render.
  const statusRef = useRef(onStatus)
  statusRef.current = onStatus
  const [status, setStatus] = useState<'live' | 'fallback'>('fallback')

  useEffect(() => {
    const canvas = canvasRef.current
    /* v8 ignore next -- the ref is attached by effect time: the canvas renders unconditionally. */
    if (canvas === null) return
    const report = (next: 'live' | 'fallback') => {
      setStatus(next)
      statusRef.current?.(next)
    }
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce)')
    let backdrop: ShardBackdrop
    try {
      backdrop = new ShardBackdrop(canvas, { ...SHARD_BACKDROP_OPTIONS, lightMode: !readDark() })
    } catch (error) {
      // No 2D context (older GPU blocklists, painted-over embeds): the CSS
      // light field carries the background instead of an empty canvas.
      console.warn('[xafa] shard backdrop unavailable, keeping the static light field', error)
      report('fallback')
      return
    }

    const resize = () => {
      backdrop.resize()
      backdrop.setLevel(readStrength())
      if (reducedMotion.matches) backdrop.renderStatic()
    }
    const syncLevel = () => {
      backdrop.setLevel(readStrength())
      // `off` is the user asking for no animated background at all: stop the
      // loop so an invisible layer costs nothing.
      if (!wantsMotion(reducedMotion, reducedTransparency)) {
        backdrop.stop()
        backdrop.renderStatic()
      } else if (!document.hidden) {
        backdrop.start()
      }
      // Reduced transparency makes the shard field a decoration over opaque
      // sheets, so the calm light field is the better ground there.
      report(wantsMotion(reducedMotion, reducedTransparency) ? 'live' : 'fallback')
    }
    const syncDark = () => { backdrop.setLightMode(!readDark()) }
    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      backdrop.setPointer(event.clientX - rect.left, event.clientY - rect.top)
    }
    const onPointerLeave = () => { backdrop.clearPointer() }
    const onVisibility = () => {
      if (document.hidden) backdrop.stop()
      else if (wantsMotion(reducedMotion, reducedTransparency)) backdrop.start()
    }

    resize()
    syncLevel()

    const checker = new ResizeObserver(resize)
    checker.observe(canvas)
    const themeObserver = new MutationObserver(() => {
      syncDark()
      syncLevel()
    })
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-ds-dark-theme', 'data-lightfield'],
    })
    reducedMotion.addEventListener('change', syncLevel)
    reducedTransparency.addEventListener('change', syncLevel)
    document.addEventListener('visibilitychange', onVisibility)
    if (wantsMotion(reducedMotion, reducedTransparency)) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave)
    }

    return () => {
      checker.disconnect()
      themeObserver.disconnect()
      reducedMotion.removeEventListener('change', syncLevel)
      reducedTransparency.removeEventListener('change', syncLevel)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      backdrop.destroy()
      report('fallback')
    }
  }, [])

  return <canvas ref={canvasRef} className={css.backdrop} aria-hidden="true" data-state={status} />
}
