/**
 * Glass folder (XAFA design 9.4): a Prism back plate, two or three paper sheets that show their top edges, and a
 * stepped-blur frosted front plate that carries the entry's own control. The wrapper adds no role, copy or action: the
 * wrapped control keeps its semantics and handlers, and the folder only reacts to them.
 */
import { useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type TransitionEvent } from 'react'
import clsx from 'clsx'
import css from './GlassFolder.module.css'

/** Visual scale: `tab` for a compact home entry, `card` for a recommendation card whose body fills the front plate. */
export type GlassFolderVariant = 'tab' | 'card'

/** Props of {@link GlassFolder}. */
export interface GlassFolderProps {
  /** Icons or thumbnails shown on the sheets, never new copy; omitted or empty draws thumbnail lines. Only the first three show. */
  readonly sheets?: readonly ReactNode[] | undefined
  /** Scale of the folder; `tab` by default. */
  readonly variant?: GlassFolderVariant | undefined
  /** Class added to the folder root. */
  readonly className?: string | undefined
  /** Front-plate content: the entry's title and its original control. */
  readonly children: ReactNode
}

/** Blur steps of the front plate, lightest at the top edge (design 9.4: 2/6/12/20px). */
const BLUR_STEPS = ['0', '1', '2', '3'] as const

function sheetFaces(sheets: readonly ReactNode[]): readonly ReactNode[] {
  if (sheets.length === 0) return [undefined, undefined, undefined]
  if (sheets.length === 1) return [sheets[0], undefined]
  return sheets.slice(0, 3)
}

function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value))
}

function tilt(folder: HTMLElement, x: number, y: number): void {
  folder.style.setProperty('--dsh-folder-px', x.toFixed(3))
  folder.style.setProperty('--dsh-folder-py', y.toFixed(3))
}

/**
 * Wrap one recommendation entry in a glass folder. A hovering pointer tilts the folder toward itself and opens the front
 * plate; keyboard focus opens it the same way, and Escape closes it until focus or the pointer leaves. A click on a
 * button inside opens the front plate fully while the sheets fly out, and the click still reaches the button unchanged.
 * Reduced-motion preference keeps the folder still and only brightens the open front plate.
 * @param props - see {@link GlassFolderProps}.
 * @returns the folder element.
 */
export function GlassFolder({ sheets = [], variant = 'tab', className, children }: GlassFolderProps) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [stowed, setStowed] = useState(false)
  const [launched, setLaunched] = useState(false)
  const open = (hovered || focused) && !stowed
  return (
    <div
      className={clsx(css.folder, variant === 'card' && css.card, className)}
      data-glass-folder={variant}
      data-open={open ? '' : undefined}
      data-launched={launched ? '' : undefined}
      onPointerEnter={(event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'touch') setHovered(true)
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return
        const box = event.currentTarget.getBoundingClientRect()
        const x = box.width === 0 ? 0 : ((event.clientX - box.left) / box.width) * 2 - 1
        const y = box.height === 0 ? 0 : ((event.clientY - box.top) / box.height) * 2 - 1
        tilt(event.currentTarget, clamp(x), clamp(y))
      }}
      onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
        setHovered(false)
        setStowed(false)
        setLaunched(false)
        tilt(event.currentTarget, 0, 0)
      }}
      onFocus={() => {
        // ui-primitives/input-modality publishes the attribute; pointer focus leaves the folder to the hover state.
        setFocused(document.documentElement.dataset.inputModality !== 'pointer')
      }}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
        setFocused(false)
        setStowed(false)
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') setStowed(true)
      }}
      onClickCapture={(event: MouseEvent<HTMLDivElement>) => {
        if (!(event.target instanceof Element) || event.target.closest('button') === null) return
        setStowed(false)
        setLaunched(true)
      }}
    >
      <div className={css.stage}>
        <span className={css.back} aria-hidden="true" />
        <span
          className={css.sheets}
          aria-hidden="true"
          onTransitionEnd={(event: TransitionEvent<HTMLSpanElement>) => {
            // The sheets fade as they fly out; their fade ending closes the flight.
            if (event.propertyName === 'opacity') setLaunched(false)
          }}
        >
          {sheetFaces(sheets).map((face, index) => (
            <span key={index} className={css.sheet} data-sheet={index}>
              {face ?? <span className={css.lines} />}
            </span>
          ))}
        </span>
        <div className={css.front}>
          {BLUR_STEPS.map(step => <span key={step} className={css.blur} data-step={step} aria-hidden="true" />)}
          <span className={css.sheen} aria-hidden="true" />
          {variant === 'card' && <div className={css.content}>{children}</div>}
        </div>
      </div>
      {variant === 'tab' && <div className={clsx(css.content, css.tabControl)}>{children}</div>}
    </div>
  )
}
