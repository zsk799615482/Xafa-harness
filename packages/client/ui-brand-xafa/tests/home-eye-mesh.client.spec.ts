import { describe, expect, it } from 'vitest'
import { EYE_ARTWORK } from '../src/client/home-eye/artwork.ts'
import { REST_POSE, writeFrame } from '../src/client/home-eye/frame.ts'
import { buildEyeMesh, triangulate, valueAt } from '../src/client/home-eye/geometry.ts'

const mesh = buildEyeMesh(EYE_ARTWORK.shape)
const facets = mesh.triangles.length / 3

function frame(pose = REST_POSE, palette = EYE_ARTWORK.light) {
  const positions = new Float32Array(mesh.triangles.length * 2).fill(Number.NaN)
  const colors = new Float32Array(mesh.triangles.length * 4).fill(Number.NaN)
  writeFrame(mesh, { ...pose }, EYE_ARTWORK, palette, positions, colors)
  return { positions, colors }
}

describe('home eye mesh', () => {
  it('builds the same mesh from the same seed', () => {
    expect(buildEyeMesh(EYE_ARTWORK.shape)).toEqual(mesh)
  })

  it('indexes only existing points and labels every facet with each region present', () => {
    const points = mesh.points.length / 2
    expect(mesh.triangles.length % 3).toBe(0)
    expect(facets).toBeGreaterThan(40)
    expect(mesh.regions).toHaveLength(facets)
    expect(mesh.tones).toHaveLength(facets)
    expect(mesh.gaze).toHaveLength(points)
    expect(mesh.lift).toHaveLength(points)
    for (const index of mesh.triangles) expect(index).toBeLessThan(points)
    expect(new Set(mesh.regions)).toEqual(new Set(['lid', 'iris', 'pupil']))
  })

  it('triangulates a convex quadrilateral into two facets', () => {
    const triangles = triangulate([0, 1, 0, 1.2], [0, 0, 1, 1.1])
    expect(triangles).toHaveLength(6)
    expect(new Set(triangles)).toEqual(new Set([0, 1, 2, 3]))
  })

  it('reads bounded indices and returns zero past the end', () => {
    expect(valueAt(new Float32Array([2.5]), 0)).toBe(2.5)
    expect(valueAt([1], 1)).toBe(0)
  })
})

describe('home eye frame', () => {
  it('writes a finite position and an in-range color for every vertex in both schemes', () => {
    for (const palette of [EYE_ARTWORK.light, EYE_ARTWORK.dark]) {
      const { positions, colors } = frame(REST_POSE, palette)
      for (const value of positions) expect(Number.isFinite(value)).toBe(true)
      for (const value of colors) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })

  it('gives the three vertices of a facet one color', () => {
    const { colors } = frame()
    for (let facet = 0; facet < facets; facet++) {
      const first = Array.from(colors.subarray(facet * 12, facet * 12 + 4))
      expect(Array.from(colors.subarray(facet * 12 + 4, facet * 12 + 8))).toEqual(first)
      expect(Array.from(colors.subarray(facet * 12 + 8, facet * 12 + 12))).toEqual(first)
    }
  })

  it('moves the iris with the gaze and keeps the outline corners in place', () => {
    const rest = frame()
    const right = frame({ ...REST_POSE, gazeX: 1 })
    expect(right.positions).not.toEqual(rest.positions)
    // Corners sit at x = ±1 with zero gaze weight; only the seam inset moves them, never beyond the outline.
    for (let vertex = 0; vertex < right.positions.length / 2; vertex++) {
      expect(Math.abs(valueAt(right.positions, vertex * 2))).toBeLessThanOrEqual(1 + EYE_ARTWORK.gazeRange)
    }
  })
})
