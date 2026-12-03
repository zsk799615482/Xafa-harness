/**
 * Fixed artwork of the home eye: outline, per-scheme palettes drawn from the academy logo's measured blues, lighting,
 * and motion constants. The values are presentation, not deployment configuration.
 */
import type { EyeShape } from './geometry.ts'

/** Linear RGB triple in [0, 1]. */
export type Rgb = readonly [number, number, number]

/** Facet colors for one color scheme. */
export interface EyePalette {
  /** Lid and sclera tones, picked per facet. */
  readonly lid: readonly Rgb[]
  /** Iris tones, picked per facet. */
  readonly iris: readonly Rgb[]
  /** Pupil color. */
  readonly pupil: Rgb
  /** Specular highlight color. */
  readonly glint: Rgb
  /** Opacity of lid facets; iris and pupil facets are opaque. */
  readonly lidAlpha: number
}

/** Complete eye artwork. */
export interface EyeArtwork {
  /** Mesh outline and radii. */
  readonly shape: EyeShape
  /** Palette under the light scheme. */
  readonly light: EyePalette
  /** Palette under the dark scheme. */
  readonly dark: EyePalette
  /** Shade floor of an unlit facet. */
  readonly ambient: number
  /** Diffuse weight. */
  readonly diffuse: number
  /** Specular weight. */
  readonly glint: number
  /** Specular exponent. */
  readonly shine: number
  /** Facet scale about its centroid; the remainder leaves the light seams of the logo's polygons. */
  readonly seam: number
  /** Largest iris travel toward the pointer, in mesh units. */
  readonly gazeRange: number
  /** Light distance above the eye plane; smaller values sharpen the pointer's effect. */
  readonly lightDepth: number
  /** Per-frame easing toward the pointer target. */
  readonly ease: number
  /** Period of the idle light orbit while no pointer moves. */
  readonly idlePeriodMs: number
  /** Half eye width as a fraction of the canvas width. */
  readonly extent: number
}

/**
 * Convert `#rrggbb` to an RGB triple.
 * @param hex - six-digit hex color.
 * @returns the color in [0, 1] channels.
 */
function rgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

/** Academy blues measured from the logo (spec §4.2): deep, middle, and light facets. */
const ACADEMY_IRIS = ['#1050a0', '#105aa2', '#1d7eb7', '#3090c0', '#4da3cd', '#1d7eb7', '#105aa2', '#3090c0'].map(rgb)

/** The shipped eye. */
export const EYE_ARTWORK: EyeArtwork = {
  shape: { halfHeight: 0.46, lowerRatio: 0.82, irisRadius: 0.34, pupilRadius: 0.14, seed: 20_260 },
  light: {
    lid: ['#e6f1fb', '#d6e8f7', '#c8dff3', '#eef5fc', '#dbeaf8', '#cfe3f5'].map(rgb),
    iris: ACADEMY_IRIS,
    pupil: rgb('#0b2f63'),
    glint: rgb('#ffffff'),
    lidAlpha: 0.88,
  },
  dark: {
    lid: ['#2b3846', '#334253', '#263240', '#3a4b5d', '#2f3d4c', '#364657'].map(rgb),
    iris: ACADEMY_IRIS,
    pupil: rgb('#081a36'),
    glint: rgb('#cfe6ff'),
    lidAlpha: 0.9,
  },
  ambient: 0.62,
  diffuse: 0.5,
  glint: 0.45,
  shine: 28,
  seam: 0.965,
  gazeRange: 0.09,
  lightDepth: 1.1,
  ease: 0.08,
  idlePeriodMs: 14_000,
  extent: 0.45,
}
