/** Low-poly eye mesh for the home visual: a seeded point set inside an almond outline, Delaunay-triangulated once. */

/** Shading class of one facet, chosen from its centroid. */
export type FacetRegion = 'lid' | 'iris' | 'pupil'

/** Eye outline and inner radii in units of half the eye width; `seed` places the irregular inner points. */
export interface EyeShape {
  /** Upper-lid height on the center line. */
  readonly halfHeight: number
  /** Lower-lid depth as a fraction of the upper-lid height. */
  readonly lowerRatio: number
  /** Iris radius. */
  readonly irisRadius: number
  /** Pupil radius. */
  readonly pupilRadius: number
  /** Seed of the point jitter, lift jitter, and facet tones. */
  readonly seed: number
}

/** Triangulated eye. Point arrays are indexed by point; `regions` and `tones` by facet. */
export interface EyeMesh {
  /** Interleaved x, y per point; y points up. */
  readonly points: Float32Array
  /** How far each point follows the gaze, 0 (fixed outline) to 1 (iris and pupil). */
  readonly gaze: Float32Array
  /** Height of each point above the eye plane, used for facet normals. */
  readonly lift: Float32Array
  /** Three point indices per facet. */
  readonly triangles: Uint16Array
  /** Region of each facet. */
  readonly regions: readonly FacetRegion[]
  /** Palette tone index of each facet. */
  readonly tones: Uint8Array
}

/**
 * Seeded uniform generator (mulberry32), so one shape always yields the same mesh.
 * @param seed - 32-bit seed.
 * @returns a function returning values in [0, 1).
 */
function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Read an indexed number whose index the caller has already bounded.
 * @param values - source array.
 * @param index - position in `values`.
 * @returns the value, or 0 past the end.
 */
export function valueAt(values: ArrayLike<number>, index: number): number {
  return values[index] ?? 0
}

/**
 * Upper-lid height at `x`; a concave arc, so the almond stays convex.
 * @param shape - eye outline.
 * @param x - horizontal position in [-1, 1].
 * @returns the lid's y.
 */
export function upperLid(shape: EyeShape, x: number): number {
  return shape.halfHeight * Math.max(0, 1 - x * x) ** 0.85
}

/**
 * Lower-lid position at `x`; a convex arc below the center line.
 * @param shape - eye outline.
 * @param x - horizontal position in [-1, 1].
 * @returns the lid's y.
 */
export function lowerLid(shape: EyeShape, x: number): number {
  return -shape.halfHeight * shape.lowerRatio * Math.max(0, 1 - x * x) ** 0.9
}

/**
 * Delaunay triangulation by Bowyer–Watson. The points lie on or inside a convex outline, so every returned facet
 * lies inside it and no clipping pass is needed.
 * @param xs - point x coordinates.
 * @param ys - point y coordinates.
 * @returns three point indices per facet.
 */
export function triangulate(xs: readonly number[], ys: readonly number[]): number[] {
  const count = xs.length
  const px = [...xs, -20, 20, 0]
  const py = [...ys, -20, -20, 20]
  interface Facet { a: number; b: number; c: number; x: number; y: number; r2: number }
  const facet = (a: number, b: number, c: number): Facet => {
    const ax = valueAt(px, a), ay = valueAt(py, a), bx = valueAt(px, b), by = valueAt(py, b), cx = valueAt(px, c), cy = valueAt(py, c)
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    // Collinear corners have no circumcircle; an infinite one makes the next insertion replace the facet.
    if (Math.abs(d) < 1e-12) return { a, b, c, x: 0, y: 0, r2: Number.POSITIVE_INFINITY }
    const a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy
    const x = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d
    const y = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d
    return { a, b, c, x, y, r2: (ax - x) ** 2 + (ay - y) ** 2 }
  }
  let facets = [facet(count, count + 1, count + 2)]
  for (let point = 0; point < count; point++) {
    const x = valueAt(px, point), y = valueAt(py, point)
    const kept: Facet[] = []
    const edges = new Map<string, readonly [number, number]>()
    for (const current of facets) {
      if ((x - current.x) ** 2 + (y - current.y) ** 2 > current.r2) {
        kept.push(current)
        continue
      }
      for (const [u, v] of [[current.a, current.b], [current.b, current.c], [current.c, current.a]] as const) {
        const key = u < v ? `${u},${v}` : `${v},${u}`
        // An edge shared by two removed facets is interior to the cavity.
        if (edges.has(key)) edges.delete(key)
        else edges.set(key, [u, v])
      }
    }
    for (const [u, v] of edges.values()) kept.push(facet(u, v, point))
    facets = kept
  }
  return facets.filter(current => current.a < count && current.b < count && current.c < count)
    .flatMap(current => [current.a, current.b, current.c])
}

/**
 * Build the eye mesh: the lid outline and its corners stay fixed; a lid ring, an iris collar, the iris and pupil
 * rings, and the pupil center follow the gaze with decreasing weight toward the lids.
 * @param shape - eye outline and radii.
 * @returns the triangulated mesh.
 */
export function buildEyeMesh(shape: EyeShape): EyeMesh {
  const next = random(shape.seed)
  const jitter = (amount: number): number => (next() - 0.5) * 2 * amount
  const xs: number[] = []
  const ys: number[] = []
  const gaze: number[] = []
  const lift: number[] = []
  const add = (x: number, y: number, weight: number, height: number): void => {
    xs.push(x)
    ys.push(y)
    gaze.push(weight)
    lift.push(height)
  }
  const dome = (x: number, y: number): number => 0.42 * Math.sqrt(Math.max(0, 1 - x * x - (y * 1.6) ** 2))
  const inside = (x: number, y: number, margin: number): boolean =>
    Math.abs(x) < 1 && y < upperLid(shape, x) * margin && y > lowerLid(shape, x) * margin

  add(-1, 0, 0, 0)
  add(1, 0, 0, 0)
  const outline = 14
  for (let step = 1; step < outline; step++) {
    const x = -Math.cos((Math.PI * step) / outline)
    add(x, upperLid(shape, x), 0, jitter(0.02))
    add(x, lowerLid(shape, x), 0, jitter(0.02))
  }
  for (let step = 1; step < 10; step++) {
    const x = -Math.cos((Math.PI * step) / 10) * 0.86 + jitter(0.02)
    if (Math.abs(x) < shape.irisRadius * 1.5) continue
    for (const y of [upperLid(shape, x) * 0.55 + jitter(0.015), lowerLid(shape, x) * 0.55 + jitter(0.015)]) {
      add(x, y, 0.2, dome(x, y) + jitter(0.05))
    }
  }
  const ring = (points: number, radius: number, weight: number, offset: number, height: number): void => {
    for (let step = 0; step < points; step++) {
      const angle = offset + (2 * Math.PI * step) / points + jitter(0.06)
      const reach = radius + jitter(radius * 0.04)
      const x = Math.cos(angle) * reach
      const y = Math.sin(angle) * reach
      if (inside(x, y, 0.88)) add(x, y, weight, dome(x, y) + height + jitter(0.04))
    }
  }
  ring(14, shape.irisRadius * 1.42, 0.45, 0.2, 0)
  ring(12, shape.irisRadius, 1, 0, 0.06)
  ring(9, (shape.irisRadius + shape.pupilRadius) / 2, 1, 0.35, 0.05)
  ring(7, shape.pupilRadius, 1, 0.1, -0.02)
  add(0, 0, 1, dome(0, 0) - 0.05)

  const triangles = triangulate(xs, ys)
  const regions: FacetRegion[] = []
  const tones = new Uint8Array(triangles.length / 3)
  for (let index = 0; index < triangles.length; index += 3) {
    const a = valueAt(triangles, index), b = valueAt(triangles, index + 1), c = valueAt(triangles, index + 2)
    const cx = (valueAt(xs, a) + valueAt(xs, b) + valueAt(xs, c)) / 3
    const cy = (valueAt(ys, a) + valueAt(ys, b) + valueAt(ys, c)) / 3
    const distance = Math.hypot(cx, cy)
    regions.push(distance < shape.pupilRadius * 1.1 ? 'pupil' : distance < shape.irisRadius * 1.04 ? 'iris' : 'lid')
    tones[index / 3] = Math.floor(next() * 8)
  }
  const points = new Float32Array(xs.length * 2)
  xs.forEach((x, index) => {
    points[index * 2] = x
    points[index * 2 + 1] = valueAt(ys, index)
  })
  return {
    points,
    gaze: Float32Array.from(gaze),
    lift: Float32Array.from(lift),
    triangles: Uint16Array.from(triangles),
    regions,
    tones,
  }
}
