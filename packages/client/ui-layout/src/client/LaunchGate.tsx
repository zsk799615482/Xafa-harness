/**
 * Launch gate (design spec §9.5): the brand splash, then the academy sign-in
 * card, both over one Gradient ASCII field, then the exit that hands the frame
 * to the shell. Only the foreground changes between splash and card; the field
 * keeps running underneath, so the launch never flashes an empty frame.
 *
 * While mounted the gate publishes its phase as `html[data-xafa-launch]` so the
 * shard backdrop can hold back, and on an admitted sign-in it sets
 * `html[data-xafa-enter]` for the staggered entrance of the columns. A stored
 * session inside its lifetime skips the gate before it paints.
 */
import { useEffect, useId, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode, SubmitEvent } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { ASCII_FIELD_OPTIONS, AsciiField } from './ascii-field.ts'
import { demoAuth, readSessionState, writeSession } from './demo-auth.ts'
import type { SignInFailure, SignInResult } from './demo-auth.ts'
import type { NS } from './launch-locales.ts'
import universityLight from './assets/xafa-university-light.png'
import universityDark from './assets/xafa-university-dark.png'
import lockupLight from './assets/xafa-lockup-light.png'
import lockupDark from './assets/xafa-lockup-dark.png'
import css from './LaunchGate.module.css'

/** Version line on the card. The client has no version channel yet; packaging replaces this with the shipped version. */
const APP_VERSION = '0.2.3-alpha.3'

/** Splash dwell (spec: one to two seconds), and the shorter dwell under reduced motion. */
const SPLASH_MS = 1200
const SPLASH_REDUCED_MS = 620

/** Exit fade; matches the `.gate` opacity transition in LaunchGate.module.css. */
const EXIT_MS = 640
const EXIT_REDUCED_MS = 220

/** Lifetime of `html[data-xafa-enter]` after the gate unmounts; covers the column stagger. */
const ENTER_MS = 1200

/** Gate phase: splash, card, exit fade, or unmounted. */
type Phase = 'splash' | 'login' | 'exit' | 'done'

/** Inline card error; every value is a key of the launch dictionary. */
type CardError = SignInFailure | 'emptyAccount' | 'emptyPassword'

/** Expandable help under the card. */
type HelpPanel = 'forgot' | 'firstUse'

/** Full props of the launch gate contribution. */
export type LaunchGateProps = PropsRuntime<'shell.launch'> & PropsLocale<typeof NS>

/** Whether the system asks for reduced motion; false where media queries are absent. */
function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Whether the resolved palette is the dark one. */
function readDark(): boolean {
  return document.body.hasAttribute('data-ds-dark-theme')
}

/** Props for {@link AsciiSurface}. */
interface AsciiSurfaceProps {
  /** Receives the live renderer so the gate can route pointer ripples to it. */
  field: { current: AsciiField | null }
  /** Run the field a step calmer, as the card page does. */
  quiet: boolean
  /** Play the center-out exit scatter. */
  scatter: boolean
  /** Paint one static frame instead of animating. */
  reducedMotion: boolean
}

/**
 * Canvas that owns the Gradient ASCII renderer; unmounting it destroys the renderer.
 * @param props - renderer handle and run mode.
 * @returns the field canvas.
 */
function AsciiSurface({ field, quiet, scatter, reducedMotion }: AsciiSurfaceProps): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    /* v8 ignore next -- the ref is attached by effect time: the canvas renders unconditionally. */
    if (canvas === null) return undefined
    let renderer: AsciiField
    try {
      renderer = new AsciiField(canvas, { ...ASCII_FIELD_OPTIONS, lightMode: !readDark() })
    } catch (error) {
      // No 2D context: the gate keeps its flat base colour under the card.
      console.warn('[xafa] ASCII field unavailable, keeping the flat launch ground', error)
      return undefined
    }
    field.current = renderer
    renderer.resize()
    // Reduced motion keeps the static first frame that resize() painted.
    if (!reducedMotion) renderer.start()
    const checker = new ResizeObserver(() => { renderer.resize() })
    checker.observe(canvas)
    const themeObserver = new MutationObserver(() => { renderer.configure({ lightMode: !readDark() }) })
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    return () => {
      checker.disconnect()
      themeObserver.disconnect()
      renderer.destroy()
      field.current = null
    }
  }, [field, reducedMotion])

  useEffect(() => {
    if (quiet) field.current?.configure({ speed: 0.6, density: 0.55 })
  }, [field, quiet])

  useEffect(() => {
    if (scatter && !reducedMotion) field.current?.scatter()
  }, [field, scatter, reducedMotion])

  return <canvas ref={canvasRef} className={css.field} aria-hidden="true" />
}

/**
 * The paired academy marks, light and dark bitmaps both rendered; CSS shows the one matching the theme.
 * @param props - extra class for the placement.
 * @returns the logo pair.
 */
function Logos({ className }: { className?: string | undefined }): ReactNode {
  return (
    <div className={[css.logos, className].filter(Boolean).join(' ')} aria-hidden="true">
      <img className={`${css.logo} ${css.logoLight}`} src={universityLight} alt="" draggable={false} />
      <img className={`${css.logo} ${css.logoDark}`} src={universityDark} alt="" draggable={false} />
      <span className={css.divider} />
      <img className={`${css.logo} ${css.logoLight}`} src={lockupLight} alt="" draggable={false} />
      <img className={`${css.logo} ${css.logoDark}`} src={lockupDark} alt="" draggable={false} />
    </div>
  )
}

/**
 * Full-frame launch surface: splash, sign-in card, exit.
 * @param props - runtime props and the launch dictionary.
 * @returns the gate, or nothing once the session is admitted.
 */
export function LaunchGate({ t }: LaunchGateProps): ReactNode {
  const [reducedMotion] = useState(prefersReducedMotion)
  const [session] = useState(readSessionState)
  const [phase, setPhase] = useState<Phase>(() =>
    session === 'active' ? 'done' : session === 'expired' ? 'login' : 'splash')
  const [expired, setExpired] = useState(session === 'expired')
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<CardError | null>(null)
  const [panel, setPanel] = useState<HelpPanel | null>(null)
  const fieldRef = useRef<AsciiField | null>(null)
  const accountRef = useRef<HTMLInputElement | null>(null)
  const passwordRef = useRef<HTMLInputElement | null>(null)
  const alive = useRef(true)
  const titleId = useId()
  const errorId = useId()
  const panelId = useId()

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])

  useEffect(() => () => {
    delete document.documentElement.dataset.xafaLaunch
    delete document.documentElement.dataset.xafaEnter
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (phase === 'done') {
      delete root.dataset.xafaLaunch
      if (root.dataset.xafaEnter === undefined) return undefined
      const timer = setTimeout(() => { delete root.dataset.xafaEnter }, ENTER_MS)
      return () => { clearTimeout(timer) }
    }
    root.dataset.xafaLaunch = phase
    if (phase === 'splash') {
      const timer = setTimeout(() => { setPhase('login') }, reducedMotion ? SPLASH_REDUCED_MS : SPLASH_MS)
      return () => { clearTimeout(timer) }
    }
    if (phase === 'exit') {
      root.dataset.xafaEnter = ''
      const timer = setTimeout(() => { setPhase('done') }, reducedMotion ? EXIT_REDUCED_MS : EXIT_MS)
      return () => { clearTimeout(timer) }
    }
    return undefined
  }, [phase, reducedMotion])

  useEffect(() => {
    if (phase === 'login') accountRef.current?.focus()
  }, [phase])

  if (phase === 'done') return null

  const submit = async (id: string, secret: string): Promise<void> => {
    let result: SignInResult
    try {
      result = await demoAuth.signIn(id, secret)
    } catch (failure) {
      // A provider that throws has no outcome to show but "unavailable".
      console.warn('[xafa] sign-in provider failed', failure)
      result = { ok: false, reason: 'unavailable' }
    }
    if (!alive.current) return
    setPending(false)
    if (!result.ok) {
      setError(result.reason)
      if (result.reason === 'invalid') passwordRef.current?.select()
      return
    }
    writeSession(result.token)
    setPhase('exit')
  }

  const onSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    if (pending) return
    const id = account.trim()
    if (id === '') {
      setError('emptyAccount')
      accountRef.current?.focus()
      return
    }
    if (password === '') {
      setError('emptyPassword')
      passwordRef.current?.focus()
      return
    }
    setError(null)
    setExpired(false)
    setPending(true)
    void submit(id, password)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    fieldRef.current?.ripple(event.clientX - rect.left, event.clientY - rect.top)
  }

  const togglePanel = (next: HelpPanel): void => {
    setPanel(current => current === next ? null : next)
  }

  const accountError = error === 'emptyAccount' || error === 'invalid'
  const passwordError = error === 'emptyPassword' || error === 'invalid'

  return (
    <div className={css.gate} data-phase={phase} onPointerDown={onPointerDown}>
      <AsciiSurface field={fieldRef} quiet={phase !== 'splash'} scatter={phase === 'exit'} reducedMotion={reducedMotion} />
      {phase === 'splash'
        ? (
          <div className={css.splash} role="status" aria-live="polite">
            <Logos className={css.splashLogos} />
            <div className={css.progress} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className={css.splashLabel}>{t('splash')}</p>
          </div>
        )
        : (
          <div className={css.login}>
            <section className={css.brand} aria-hidden="true">
              <Logos className={css.brandLogos} />
              <div className={css.orb}>
                <span className={css.ring} />
                <span className={css.ringInner} />
              </div>
            </section>
            <form className={css.card} onSubmit={onSubmit} noValidate aria-labelledby={titleId}>
              <header className={css.cardHeader}>
                <h1 id={titleId} className={css.title}>{t('title')}</h1>
                <p className={css.hint}>{t('hint')}</p>
              </header>
              {expired && <p className={css.expired} role="status">{t('expired')}</p>}
              <label className={css.fieldRow}>
                <span className={css.label}>{t('account')}</span>
                <input
                  ref={accountRef}
                  className={css.input}
                  type="text"
                  name="account"
                  autoComplete="username"
                  spellCheck={false}
                  placeholder={t('accountPlaceholder')}
                  value={account}
                  disabled={pending}
                  aria-invalid={accountError}
                  aria-describedby={accountError ? errorId : undefined}
                  onChange={(event) => {
                    setAccount(event.target.value)
                    if (error === 'emptyAccount') setError(null)
                  }}
                />
              </label>
              <label className={css.fieldRow}>
                <span className={css.label}>{t('password')}</span>
                <input
                  ref={passwordRef}
                  className={css.input}
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder={t('passwordPlaceholder')}
                  value={password}
                  disabled={pending}
                  aria-invalid={passwordError}
                  aria-describedby={passwordError ? errorId : undefined}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (error === 'emptyPassword') setError(null)
                  }}
                />
              </label>
              {error !== null && <p id={errorId} className={css.error} role="alert">{t(error)}</p>}
              <button type="submit" className={css.submit} disabled={pending} aria-busy={pending}>
                {pending ? t('submitting') : t('submit')}
              </button>
              <div className={css.links}>
                <button
                  type="button"
                  className={css.link}
                  aria-expanded={panel === 'forgot'}
                  aria-controls={panelId}
                  onClick={() => { togglePanel('forgot') }}
                >
                  {t('forgot')}
                </button>
                <button
                  type="button"
                  className={css.link}
                  aria-expanded={panel === 'firstUse'}
                  aria-controls={panelId}
                  onClick={() => { togglePanel('firstUse') }}
                >
                  {t('firstUse')}
                </button>
              </div>
              <p id={panelId} className={css.panel} hidden={panel === null}>
                {panel === null ? '' : t(panel === 'forgot' ? 'forgotBody' : 'firstUseBody')}
              </p>
              <p className={css.demo}>{t('demo')}</p>
              <footer className={css.footer}>
                <span className={css.version}>{t('version')} {APP_VERSION}</span>
                <details className={css.notices}>
                  <summary className={css.noticesSummary}>{t('license')}</summary>
                  <p className={css.noticesBody}>{t('noticesBody')}</p>
                </details>
              </footer>
            </form>
          </div>
        )}
    </div>
  )
}
