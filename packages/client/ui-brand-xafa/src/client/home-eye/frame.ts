/** Per-frame facet shading of the eye mesh: gaze offset, flat Lambert and Blinn shading, and seam inset. */
import type { EyeArtwork, EyePalette } from './artwork.ts'
import { valueAt, type EyeMesh } from './geometry.ts'

/** Where the eye looks and where its light comes from, each axis in [-1.2, 1.2]; y points up. */
export interface EyePose {
  /** Gaze toward the right. */
  gazeX: number
  /** Gaze upward. */
  gazeY: number
  /** Light from the right. */
  lightX: number
  /** Light from above. */
  lightY: number
}

/** Resting pose: forward gaze, light from the upper left. */
export const REST_POSE: Readonly<EyePose> = { gazeX: 0, gazeY: 0, lightX: -0.5, lightY: 0.6 }

/**
 * Write one frame: three vertices per facet, each with its facet's color.
 * @param mesh - the triangulated eye.
 * @param pose - current gaze and light.
 * @param artwork - lighting constants.
 * @param palette - colors of the active scheme.
 * @param positions - receives x, y per vertex in mesh units; length `mesh.triangles.length * 2`.
 * @param colors - receives r, g, b, a per vertex; length `mesh.triangles.length * 4`.
 */
export function writeFrame(
  mesh: EyeMesh,
  pose: EyePose,
  artwork: EyeArtwork,
  palette: EyePalette,
  positions: Float32Array,
  colors: Float32Array,
): void {
  const { points, gaze, lift, triangles, regions, tones } = mesh
  const shiftX = pose.gazeX * artwork.gazeRange
  const shiftY = pose.gazeY * artwork.gazeRange * 0.6
  const lightLength = Math.hypot(pose.lightX, pose.lightY, artwork.lightDepth)
  const lx = pose.lightX / lightLength
  const ly = pose.lightY / lightLength
  const lz = artwork.lightDepth / lightLength
  const halfLength = Math.hypot(lx, ly, lz + 1)
  const hx = lx / halfLength
  const hy = ly / halfLength
  const hz = (lz + 1) / halfLength
  for (let facet = 0; facet < regions.length; facet++) {
    const a = valueAt(triangles, facet * 3)
    const b = valueAt(triangles, facet * 3 + 1)
    const c = valueAt(triangles, facet * 3 + 2)
    const x0 = valueAt(points, a * 2) + valueAt(gaze, a) * shiftX
    const y0 = valueAt(points, a * 2 + 1) + valueAt(gaze, a) * shiftY
    const x1 = valueAt(points, b * 2) + valueAt(gaze, b) * shiftX
    const y1 = valueAt(points, b * 2 + 1) + valueAt(gaze, b) * shiftY
    const x2 = valueAt(points, c * 2) + valueAt(gaze, c) * shiftX
    const y2 = valueAt(points, c * 2 + 1) + valueAt(gaze, c) * shiftY
    const z0 = valueAt(lift, a)
    const ux = x1 - x0, uy = y1 - y0, uz = valueAt(lift, b) - z0
    const vx = x2 - x0, vy = y2 - y0, vz = valueAt(lift, c) - z0
    let nx = uy * vz - uz * vy
    let ny = uz * vx - ux * vz
    let nz = ux * vy - uy * vx
    const normalLength = Math.hypot(nx, ny, nz) || 1
    // Winding varies across the triangulation; every facet faces the viewer.
    const facing = nz < 0 ? -normalLength : normalLength
    nx /= facing
    ny /= facing
    nz /= facing
    const diffuse = Math.max(0, nx * lx + ny * ly + nz * lz)
    const specular = Math.max(0, nx * hx + ny * hy + nz * hz) ** artwork.shine
    const region = regions[facet] ?? 'lid'
    const tone = valueAt(tones, facet)
    const base = region === 'pupil'
      ? palette.pupil
      : (region === 'iris' ? palette.iris[tone % palette.iris.length] : palette.lid[tone % palette.lid.length]) ?? palette.pupil
    const shade = artwork.ambient + artwork.diffuse * diffuse
    const glint = artwork.glint * specular
    const red = Math.min(1, valueAt(base, 0) * shade + valueAt(palette.glint, 0) * glint)
    const green = Math.min(1, valueAt(base, 1) * shade + valueAt(palette.glint, 1) * glint)
    const blue = Math.min(1, valueAt(base, 2) * shade + valueAt(palette.glint, 2) * glint)
    const alpha = region === 'lid' ? palette.lidAlpha : 1
    const cx = (x0 + x1 + x2) / 3
    const cy = (y0 + y1 + y2) / 3
    for (let corner = 0; corner < 3; corner++) {
      const vertex = facet * 3 + corner
      const x = corner === 0 ? x0 : corner === 1 ? x1 : x2
      const y = corner === 0 ? y0 : corner === 1 ? y1 : y2
      positions[vertex * 2] = cx + (x - cx) * artwork.seam
      positions[vertex * 2 + 1] = cy + (y - cy) * artwork.seam
      colors[vertex * 4] = red
      colors[vertex * 4 + 1] = green
      colors[vertex * 4 + 2] = blue
      colors[vertex * 4 + 3] = alpha
    }
  }
}
