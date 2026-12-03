/**
 * Fragment-glass background renderer: a framework-free Canvas 2D field of
 * drifting glass shards behind the whole application frame (design spec §8.5,
 * R59). The parameters mirror the Aero Shards component spec, but the drawing
 * is owned here so the layer needs no WebGPU, no third-party runtime, and no
 * adapter build step; a browser without Canvas 2D falls back to the static
 * light field in AppFrame.module.css instead of leaving a hole.
 *
 * The renderer owns no DOM beyond the canvas it draws into: sizing, device
 * pixel ratio (capped at 2), visibility pausing, and the reduced-motion single
 * frame are exposed as methods the React host calls from its effects.
 */

/** Resolved drawing parameters; values come from the design spec, not from runtime config. */
export interface ShardBackdropOptions {
  /** Shard count at standard intensity; the host scales it by the light-field level. */
  count: number
  /** Base shard fill (glacier blue in the light theme, lifted in the dark theme). */
  shardColor: string
  /** Highlight accent mixed into the shard edge sheen. */
  accentColor: string
  /** Horizontal spread of the shard cluster; larger values reach further left. */
  spread: number
  /** Drift speed multiplier. */
  speed: number
  /** Glow strength of the soft bloom behind the cluster. */
  glow: number
  /** Pointer parallax response. */
  mouseStrength: number
  /** Vertical billow amount, in unit fractions of the viewport. */
  billow: number
  /** Shard size multiplier. */
  shardSize: number
  /** Depth-of-field falloff: how much nearer shards outgrow distant ones. */
  depthOfField: number
  /** Film grain opacity applied over the finished frame. */
  grain: number
  /** Parallax depth for the pointer offset. */
  parallax: number
  /** Dark-theme inversion: lifts the shard body and sheen for a graphite ground. */
  lightMode: boolean
}

/** Shard cluster parameters from the design spec (v1.1 §8.5). */
export const SHARD_BACKDROP_OPTIONS: ShardBackdropOptions = {
  count: 3100,
  shardColor: '#5db1f8',
  accentColor: '#84cff1',
  spread: 1.2,
  speed: 0.8,
  glow: 0.21,
  mouseStrength: 1,
  billow: 2,
  shardSize: 0.5,
  depthOfField: 0.78,
  grain: 0.1,
  parallax: 0.48,
  lightMode: true,
}

/** Deterministic 32-bit hash used to seed each shard from its index. */
function hash(value: number): number {
  let x = value | 0
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

interface Shard {
  /** Normalized position in the depth plane. */
  x: number
  y: number
  /** 0 is nearest, 1 is farthest. */
  depth: number
  /** Base edge length in CSS px at depth 0. */
  size: number
  /** Rotation in radians. */
  angle: number
  /** Per-shard drift phase. */
  phase: number
  /** Triangle apex factor: shards are irregular glass chips, not regular quads. */
  skew: number
}

/** One grain tile, generated once and tiled as a pattern. */
function grainTile(seed: number): HTMLCanvasElement {
  const tile = document.createElement('canvas')
  tile.width = 128
  tile.height = 128
  const ctx = tile.getContext('2d')
  if (ctx === null) return tile
  const image = ctx.createImageData(128, 128)
  for (let i = 0; i < image.data.length; i += 4) {
    const value = hash(seed + i) * 255
    image.data[i] = value
    image.data[i + 1] = value
    image.data[i + 2] = value
    image.data[i + 3] = 255
  }
  ctx.putImageData(image, 0, 0)
  return tile
}

/**
 * Drifting shard field drawn into one canvas.
 *
 * Lifecycle: construct with the target canvas, call {@link resize} once the
 * element has layout, {@link start} to run the animation loop, and
 * {@link destroy} to release listeners and the loop. {@link renderStatic}
 * paints the resting frame used under `prefers-reduced-motion` and while the
 * reduced light-field level is `off`.
 */
export class ShardBackdrop {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly options: ShardBackdropOptions
  private shards: Shard[] = []
  private readonly grain: CanvasPattern | null
  private width = 0
  private height = 0
  private dpr = 1
  private raf: number | null = null
  private last = 0
  private clock = 0
  private pointer = { x: 0, y: 0 }
  private eased = { x: 0, y: 0 }
  private level = 1
  /** Mutable so the host can flip with the theme without rebuilding the shard field. */
  private lightMode: boolean

  /**
   * @param canvas - target element; the renderer sets its backing store size.
   * @param options - resolved drawing parameters.
   */
  constructor(canvas: HTMLCanvasElement, options: ShardBackdropOptions = SHARD_BACKDROP_OPTIONS) {
    const ctx = canvas.getContext('2d', { alpha: true })
    if (ctx === null) throw new Error('Canvas 2D is unavailable for the shard backdrop')
    this.canvas = canvas
    this.ctx = ctx
    this.options = options
    this.lightMode = options.lightMode
    const patternCtx = document.createElement('canvas').getContext('2d')
    this.grain = patternCtx === null ? null : ctx.createPattern(grainTile(0x9e3779b9), 'repeat')
    this.seed()
  }

  private seed(): void {
    const count = this.options.count
    const shards: Shard[] = []
    for (let i = 0; i < count; i++) {
      const r = hash(i * 7919 + 13)
      const depth = hash(i * 104729 + 7)
      // `placement: 'right'` biases the cluster toward the right edge so the
      // navigation column keeps a calm ground; spread widens that reach.
      const bias = 0.24 + 0.76 * Math.pow(hash(i * 15485863 + 3), 1 - this.options.spread * 0.3)
      shards.push({
        x: 0.12 + bias * 1.02,
        y: hash(i * 32452843 + 5) * 1.08 - 0.04,
        depth,
        size: (4 + r * 26) * this.options.shardSize * 2,
        angle: hash(i * 49979687 + 11) * Math.PI * 2,
        phase: hash(i * 67867967 + 17) * Math.PI * 2,
        skew: 0.45 + hash(i * 86028121 + 19) * 0.5,
      })
    }
    this.shards = shards
  }

  /** Resize the backing store to the element box; the dpr is capped at 2 (spec §8.5). */
  resize(): void {
    const rect = this.canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(rect.width))
    const height = Math.max(1, Math.round(rect.height))
    if (width === this.width && height === this.height && dpr === this.dpr) return
    this.width = width
    this.height = height
    this.dpr = dpr
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
  }

  /** Set the light-field level scale in `[0, 1]`; the host maps soft/standard/strong onto it. */
  setLevel(level: number): void {
    this.level = Math.max(0, Math.min(1, level))
    if (this.raf === null) this.renderStatic()
  }

  /** Switch the light/dark ground without reseeding; the next frame picks it up. */
  setLightMode(lightMode: boolean): void {
    this.lightMode = lightMode
    if (this.raf === null) this.renderStatic()
  }

  /** Report the pointer position in CSS px relative to the canvas box (parallax). */
  setPointer(x: number, y: number): void {
    this.pointer.x = x / Math.max(1, this.width) - 0.5
    this.pointer.y = y / Math.max(1, this.height) - 0.5
  }

  /** Reset the pointer parallax to rest. */
  clearPointer(): void {
    this.pointer.x = 0
    this.pointer.y = 0
  }

  /** Start the animation loop. */
  start(): void {
    if (this.raf !== null) return
    this.last = performance.now()
    const tick = (now: number): void => {
      const delta = Math.min(64, now - this.last)
      this.last = now
      this.clock += delta * this.options.speed
      this.eased.x += (this.pointer.x - this.eased.x) * 0.05
      this.eased.y += (this.pointer.y - this.eased.y) * 0.05
      this.draw(this.clock)
      this.raf = requestAnimationFrame(tick)
    }
    this.raf = requestAnimationFrame(tick)
  }

  /** Stop the animation loop, leaving the last frame on screen. */
  stop(): void {
    if (this.raf === null) return
    cancelAnimationFrame(this.raf)
    this.raf = null
  }

  /** Paint one resting frame (reduced motion, or a fresh resize while paused). */
  renderStatic(): void {
    this.clock = 0
    this.eased.x = 0
    this.eased.y = 0
    this.draw(0)
  }

  /** Stop the loop and drop the canvas reference so the host can unmount it. */
  destroy(): void {
    this.stop()
    this.shards = []
  }

  private draw(milliseconds: number): void {
    const { ctx, width, height, dpr, options } = this
    if (width === 0 || height === 0) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const t = milliseconds / 1000
    const dark = !this.lightMode
    const px = this.eased.x * options.parallax * options.mouseStrength
    const py = this.eased.y * options.parallax * options.mouseStrength

    // Soft bloom behind the cluster: one gradient, not per-shard shadow blur.
    const bloom = ctx.createRadialGradient(
      width * 0.68, height * 0.42, 0,
      width * 0.68, height * 0.42, Math.max(width, height) * 0.62,
    )
    bloom.addColorStop(0, this.alpha(options.shardColor, options.glow * 0.5 * this.level))
    bloom.addColorStop(0.55, this.alpha(options.accentColor, options.glow * 0.18 * this.level))
    bloom.addColorStop(1, this.alpha(options.accentColor, 0))
    ctx.fillStyle = bloom
    ctx.fillRect(0, 0, width, height)

    const bodyAlpha = dark ? 0.5 : 0.42
    const edgeAlpha = dark ? 0.55 : 0.5
    for (const shard of this.shards) {
      const near = 1 - shard.depth
      const scale = (0.35 + near * options.depthOfField) * (1 + Math.sin(t * 0.22 + shard.phase) * 0.06)
      const drift = Math.sin(t * 0.12 + shard.phase) * options.billow * 0.006
      const x = (shard.x + drift + px * (0.2 + near * 0.8)) * width
      const y = (shard.y + Math.cos(t * 0.1 + shard.phase) * options.billow * 0.004 + py * (0.2 + near * 0.8)) * height
      const size = shard.size * scale
      if (size < 0.6 || x < -size || x > width + size || y < -size || y > height + size) continue
      const angle = shard.angle + Math.sin(t * 0.16 + shard.phase) * 0.12
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      // A tapered triangular chip reads as a broken glass facet; the fourth
      // point keeps the sheen edge continuous around the outline.
      const ax = x + cos * size
      const ay = y + sin * size
      const bx = x - cos * size * 0.8 - sin * size * shard.skew
      const by = y - sin * size * 0.8 + cos * size * shard.skew
      const cx = x - cos * size * 0.5 + sin * size * (1 - shard.skew)
      const cy = y - sin * size * 0.5 - cos * size * (1 - shard.skew)
      const depthFade = (0.28 + near * 0.72) * this.level
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(bx, by)
      ctx.lineTo(cx, cy)
      ctx.closePath()
      ctx.fillStyle = this.alpha(options.shardColor, bodyAlpha * depthFade * (0.4 + near * 0.6))
      ctx.fill()
      ctx.strokeStyle = this.alpha(options.accentColor, edgeAlpha * depthFade * (0.3 + near * 0.7))
      ctx.lineWidth = 0.6
      ctx.stroke()
    }

    if (this.grain !== null && options.grain > 0) {
      ctx.save()
      ctx.globalAlpha = options.grain * this.level * (dark ? 0.7 : 0.5)
      ctx.globalCompositeOperation = 'overlay'
      ctx.fillStyle = this.grain
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }
  }

  /** `rgba()` string from a hex shard color plus an alpha multiplier. */
  private alpha(color: string, alpha: number): string {
    const value = color.replace('#', '')
    const r = Number.parseInt(value.slice(0, 2), 16)
    const g = Number.parseInt(value.slice(2, 4), 16)
    const b = Number.parseInt(value.slice(4, 6), 16)
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`
  }
}
