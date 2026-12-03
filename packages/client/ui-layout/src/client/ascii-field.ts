/**
 * Gradient ASCII background renderer for the launch screen and the login page
 * (design spec §8.5, R60). A framework-free Canvas 2D field of monospace glyphs
 * driven by a value-noise flow and a horizon-shaped gradient, with the click
 * wave and the center-out scramble used by the login exit. The glyph set and
 * the palette are the component's identity: the spec pins both, so they are
 * constants here rather than theme tokens.
 *
 * The renderer draws into the canvas it is given and owns no other DOM. The
 * host drives it: {@link resize} after layout, {@link start} to animate,
 * {@link ease} for the login-page calm, {@link scatter} for the exit, and
 * {@link destroy} on unmount.
 */

/** Resolved drawing parameters; values come from the design spec. */
export interface AsciiFieldOptions {
  /** Cell pitch in CSS px. */
  cellSize: number
  /** Fraction of cells allowed to carry a glyph. */
  density: number
  /** Peak glyph opacity. */
  glyphOpacity: number
  /** Bloom strength behind the field. */
  glow: number
  /** Per-glyph brightness flicker amount. */
  flicker: number
  /** Value-curve contrast; lower values spread the gradient wider. */
  softness: number
  /** Noise advection speed. */
  flow: number
  /** Animation speed multiplier. */
  speed: number
  /** Palette layer opacity. */
  gradientOpacity: number
  /** Grain overlay opacity. */
  grain: number
  /** Dark-theme inversion. */
  lightMode: boolean
}

/** Launch-screen parameters from the design spec (v1.1 §8.5). */
export const ASCII_FIELD_OPTIONS: AsciiFieldOptions = {
  cellSize: 18,
  density: 0.8,
  glyphOpacity: 0.85,
  glow: 0.2,
  flicker: 0.2,
  softness: 0.5,
  flow: 0.5,
  speed: 1,
  gradientOpacity: 0.9,
  grain: 0.08,
  lightMode: true,
}

/** Glyph ramp; the spec pins this character set (identity of the effect). */
export const ASCII_CHARACTERS = ' =+xX0S8#@'

/** Four-stop palette; the spec pins these colors. */
export const ASCII_PALETTE = ['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8'] as const

/** Deterministic 32-bit hash to a unit float. */
function hash(value: number): number {
  let x = value | 0
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

/** Smoothstep interpolation. */
function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

/**
 * Value noise on a lattice, sampled in `[0, 1]`.
 * @param x - horizontal lattice coordinate.
 * @param y - vertical lattice coordinate.
 * @returns interpolated noise value.
 */
function noise(x: number, y: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = smooth(x - xi)
  const yf = smooth(y - yi)
  const a = hash(xi * 374761393 + yi * 668265263)
  const b = hash((xi + 1) * 374761393 + yi * 668265263)
  const c = hash(xi * 374761393 + (yi + 1) * 668265263)
  const d = hash((xi + 1) * 374761393 + (yi + 1) * 668265263)
  return a * (1 - xf) * (1 - yf) + b * xf * (1 - yf) + c * (1 - xf) * yf + d * xf * yf
}

/** Blend two `#rrggbb` colors. */
function mix(from: readonly [number, number, number], to: readonly [number, number, number], t: number): readonly [number, number, number] {
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t]
}

function parseHex(color: string): readonly [number, number, number] {
  const value = color.replace('#', '')
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

/** 24-step color lookup over the four palette stops. */
const PALETTE_LUT: string[] = Array.from({ length: 24 }, (_, index) => {
  const position = (index / 23) * (ASCII_PALETTE.length - 1)
  const from = Math.min(ASCII_PALETTE.length - 2, Math.floor(position))
  const t = position - from
  const fromColor = ASCII_PALETTE[from] as string
  const toColor = ASCII_PALETTE[from + 1] as string
  const [r, g, b] = mix(parseHex(fromColor), parseHex(toColor), t)
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
})

interface Cell {
  /** Lattice position in cells. */
  column: number
  row: number
  /** Stable visibility roll against `density`. */
  roll: number
  /** Stable flicker phase. */
  phase: number
}

interface Ripple {
  x: number
  y: number
  born: number
}

/**
 * Animated ASCII field for the launch and login surfaces.
 *
 * `scatter()` starts the exit: glyphs are flung outward from the field center,
 * outer rings leading, while the whole layer fades — the spec's 600ms
 * transition into the app.
 */
export class AsciiField {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private options: AsciiFieldOptions
  private cells: Cell[] = []
  private width = 0
  private height = 0
  private dpr = 1
  private raf: number | null = null
  private last = 0
  private clock = 0
  private started = 0
  private ripples: Ripple[] = []
  private scatterStart: number | null = null

  /**
   * @param canvas - target element; the renderer sets its backing store size.
   * @param options - resolved drawing parameters.
   */
  constructor(canvas: HTMLCanvasElement, options: AsciiFieldOptions = ASCII_FIELD_OPTIONS) {
    const ctx = canvas.getContext('2d', { alpha: true })
    if (ctx === null) throw new Error('Canvas 2D is unavailable for the ASCII field')
    this.canvas = canvas
    this.ctx = ctx
    this.options = options
    this.started = performance.now()
  }

  /** Replace the drawing parameters (the login page runs the field a step calmer). */
  configure(options: Partial<AsciiFieldOptions>): void {
    this.options = { ...this.options, ...options }
    if (this.raf === null) this.renderFrame(this.clock)
  }

  /** Resize the backing store and rebuild the cell grid; the dpr is capped at 2. */
  resize(): void {
    const rect = this.canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(rect.width))
    const height = Math.max(1, Math.round(rect.height))
    const cell = this.options.cellSize
    const columns = Math.ceil(width / cell)
    const rows = Math.ceil(height / cell)
    if (width !== 0) {
      this.width = width
      this.height = height
      this.dpr = dpr
      this.canvas.width = Math.round(width * dpr)
      this.canvas.height = Math.round(height * dpr)
      const cells: Cell[] = []
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const seed = row * columns + column
          cells.push({
            column,
            row,
            roll: hash(seed * 2654435761 + 97),
            phase: hash(seed * 40503 + 31) * Math.PI * 2,
          })
        }
      }
      this.cells = cells
    }
    if (this.raf === null) this.renderFrame(this.clock)
  }

  /** Start the animation loop. */
  start(): void {
    if (this.raf !== null) return
    this.last = performance.now()
    const tick = (now: number): void => {
      const delta = Math.min(64, now - this.last)
      this.last = now
      this.clock += delta * this.options.speed
      this.renderFrame(this.clock)
      this.raf = requestAnimationFrame(tick)
    }
    this.raf = requestAnimationFrame(tick)
  }

  /** Stop the loop, leaving the last frame on screen. */
  stop(): void {
    if (this.raf === null) return
    cancelAnimationFrame(this.raf)
    this.raf = null
  }

  /** Add a click ripple at a canvas-relative point (spec `clickEffect: 'wave'`). */
  ripple(x: number, y: number): void {
    this.ripples.push({ x, y, born: performance.now() })
  }

  /** Begin the exit scatter; a second call is a no-op. */
  scatter(): void {
    this.scatterStart ??= performance.now()
  }

  /** True once the exit scatter has finished painting. */
  get scattered(): boolean {
    return this.scatterStart !== null && performance.now() - this.scatterStart > 640
  }

  /** Stop the loop and drop the cell grid. */
  destroy(): void {
    this.stop()
    this.cells = []
    this.ripples = []
  }

  private renderFrame(milliseconds: number): void {
    const { ctx, width, height, dpr, options } = this
    if (width === 0 || height === 0) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const t = milliseconds / 1000
    const dark = !options.lightMode
    const now = performance.now()
    const introProgress = Math.min(1, (now - this.started) / 900)
    const intro = smooth(introProgress)
    const scatter = this.scatterStart === null ? 0 : Math.min(1, (now - this.scatterStart) / 600)
    const scatterEase = smooth(scatter)
    const centerX = width * 0.5
    const centerY = height * 0.5
    const maxRadius = Math.hypot(centerX, centerY)

    // Bloom: the gradient's own light, sitting under the glyphs.
    const bloom = ctx.createRadialGradient(centerX, height * 0.55, 0, centerX, height * 0.55, Math.max(width, height) * 0.7)
    bloom.addColorStop(0, this.alpha(ASCII_PALETTE[0], options.glow * options.gradientOpacity * 0.55))
    bloom.addColorStop(0.5, this.alpha(ASCII_PALETTE[1], options.glow * options.gradientOpacity * 0.12))
    bloom.addColorStop(1, this.alpha(ASCII_PALETTE[0], 0))
    ctx.fillStyle = bloom
    ctx.fillRect(0, 0, width, height)

    const cell = options.cellSize
    const fontSize = cell * 0.86
    ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const characters = ASCII_CHARACTERS
    this.ripples = this.ripples.filter(ripple => (now - ripple.born) / 900 < 1)
    const activeRipples = this.ripples
    const flowX = t * 0.16 * options.flow
    const flowY = t * 0.1 * options.flow
    const horizon = 0.58
    const spread = 0.16 + options.softness * 0.34

    for (const item of this.cells) {
      if (item.roll > options.density) continue
      const nx = item.column / Math.max(1, width / cell)
      const ny = item.row / Math.max(1, height / cell)
      // Horizon: a luminous band with noise advecting through it, plus a faint
      // second octave so the band never looks like a mechanical gradient.
      const band = Math.exp(-((ny - horizon) * (ny - horizon)) / (2 * spread * spread))
      const n = noise(nx * 3.1 + flowX + item.phase * 0.05, ny * 2.6 - flowY)
      const shimmer = noise(nx * 7 - flowX * 0.6, ny * 6 + flowY * 0.4)
      let value = band * (0.5 + n * 0.62) + shimmer * 0.22 + (1 - ny) * 0.06
      for (const ripple of activeRipples) {
        const age = (now - ripple.born) / 900
        if (age >= 1) continue
        const radius = age * maxRadius * 0.9
        const x = item.column * cell + cell / 2
        const y = item.row * cell + cell / 2
        const distance = Math.hypot(x - ripple.x, y - ripple.y)
        const ring = 1 - Math.min(1, Math.abs(distance - radius) / (cell * 6))
        value += ring * (1 - age) * 0.45
      }
      value = Math.max(0, Math.min(1, value * intro))
      if (value < 0.045) continue

      const glyphIndex = Math.min(characters.length - 1, Math.floor(value * (characters.length - 1) + 0.5))
      const glyph = characters[glyphIndex] ?? ' '
      if (glyph === ' ') continue

      const flicker = 1 - options.flicker * 0.5 + options.flicker * hash(item.column * 131 + item.row * 977 + Math.floor(t * 6)) * 0.5
      const colorIndex = Math.min(PALETTE_LUT.length - 1, Math.round(value * (PALETTE_LUT.length - 1)))
      let x = item.column * cell + cell / 2
      let y = item.row * cell + cell / 2
      let alpha = options.glyphOpacity * value * flicker * (dark ? 1 : 0.92)
      if (scatter > 0) {
        const dx = x - centerX
        const dy = y - centerY
        const distance = Math.max(1, Math.hypot(dx, dy))
        const ring = distance / maxRadius
        // Outer rings leave first: the stagger is a function of the radius.
        const local = Math.max(0, Math.min(1, (scatterEase - ring * 0.45) / 0.55))
        const push = local * (90 + ring * 260)
        x += (dx / distance) * push
        y += (dy / distance) * push
        alpha *= 1 - local
        if (alpha <= 0.01) continue
      }
      ctx.globalAlpha = alpha
      ctx.fillStyle = PALETTE_LUT[colorIndex] ?? PALETTE_LUT[0] ?? 'transparent'
      ctx.fillText(glyph, x, y)
      ctx.globalAlpha = 1
    }

    if (options.grain > 0) {
      ctx.save()
      ctx.globalAlpha = options.grain * (dark ? 0.8 : 0.55) * (1 - scatter)
      ctx.fillStyle = this.grainFill()
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }
  }

  private grainPatternCache: CanvasPattern | null = null

  private buildGrainPattern(): CanvasPattern | null {
    if (this.grainPatternCache !== null) return this.grainPatternCache
    const tile = document.createElement('canvas')
    tile.width = 96
    tile.height = 96
    const tileCtx = tile.getContext('2d')
    if (tileCtx === null) return null
    const image = tileCtx.createImageData(96, 96)
    for (let i = 0; i < image.data.length; i += 4) {
      const value = hash(0x85ebca6b + i) * 255
      image.data[i] = value
      image.data[i + 1] = value
      image.data[i + 2] = value
      image.data[i + 3] = 255
    }
    tileCtx.putImageData(image, 0, 0)
    this.grainPatternCache = this.ctx.createPattern(tile, 'repeat')
    return this.grainPatternCache
  }

  private grainFill(): CanvasPattern | string {
    return this.buildGrainPattern() ?? 'rgba(0, 0, 0, 0)'
  }

  private alpha(color: string, alpha: number): string {
    const [r, g, b] = parseHex(color)
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`
  }
}
