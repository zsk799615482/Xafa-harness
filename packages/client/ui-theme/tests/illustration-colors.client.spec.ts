/** Decorative artwork resolves theme tokens to distinct foreground, backing, and detail colors. */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { parseRules, varReferences } from './stylesheet-scan.ts'

const stylesheet = readFileSync(resolve(import.meta.dirname, '../src/styles/design-platform.css'), 'utf8')
const illustration = readFileSync(resolve(import.meta.dirname, '../../ui-schedule/src/client/ScheduleEmptyIllustration.tsx'), 'utf8')
const rules = parseRules(stylesheet)
const PREFIX = '--dsw-alias-illustration-'
const ROLES = ['background', 'backing', 'detail', 'inset', 'shadow', 'surface'] as const

type Rgb = [number, number, number]

function definitions(dark: boolean): Map<string, string> {
  const selector = dark ? 'body[data-ds-dark-theme]' : 'body'
  return new Map(rules.filter(rule => rule.selectors.includes(selector)).flatMap(rule => rule.declarations))
}

function resolveColor(palette: Map<string, string>, name: string): Rgb {
  const seen = new Set<string>()
  let current = name
  while (palette.has(current) && !seen.has(current)) {
    seen.add(current)
    const value = palette.get(current)!
    const [reference] = varReferences(value)
    if (reference !== undefined) {
      expect(value, current).toMatch(/^var\(\s*--[\w-]+\s*\)$/)
      current = reference
      continue
    }
    const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(value)
    if (hex !== null) return [Number.parseInt(hex[1]!, 16), Number.parseInt(hex[2]!, 16), Number.parseInt(hex[3]!, 16)]
    const rgb = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(value)
    expect(rgb, `${name}: ${current} = ${value}`).not.toBeNull()
    return [Number(rgb![1]), Number(rgb![2]), Number(rgb![3])]
  }
  throw new Error(`Unresolved color ${name}: ${current}`)
}

function illustrationColors(palette: Map<string, string>) {
  return Object.fromEntries(ROLES.map(role => [role, resolveColor(palette, `${PREFIX}${role}`)]))
}

function luminance(rgb: Rgb): number {
  const linear = rgb.map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722
}

function expectDarkLayers(palette: Map<string, string>): void {
  const color = (role: string): Rgb => resolveColor(palette, `${PREFIX}${role}`)
  expect(luminance(color('backing'))).toBeGreaterThan(luminance(color('surface')))
  expect(luminance(color('surface'))).toBeGreaterThan(luminance(color('background')))
  for (const role of ['surface', 'backing', 'background']) expect(color('detail')).not.toEqual(color(role))
  expect(color('inset')).toEqual(color('surface'))
  expect(color('shadow')).toEqual(color('surface'))
}

function expectConsumerColors(source: string, palette: Map<string, string>): void {
  const consumed = new Set(varReferences(source))
  const defined = [...palette.keys()].filter(name => name.startsWith(PREFIX)).sort()
  expect([...consumed].sort()).toEqual(defined)
  expect(consumed.size).toBe(ROLES.length)
  for (const name of consumed) resolveColor(palette, name)
}

const lightColors = {
  background: [246, 248, 251],
  backing: [184, 198, 217],
  detail: [125, 186, 227],
  inset: [255, 255, 255],
  shadow: [255, 255, 255],
  surface: [255, 255, 255],
}

it('resolves the light artwork colors, including surface-colored insets and shadows', () => {
  expect(illustrationColors(definitions(false))).toEqual(lightColors)
})

it.each([false, true])('defines the approved light static steps in the dark=%s palette', (dark) => {
  const palette = definitions(dark)
  expect(resolveColor(palette, '--dsw-static-neutral-bluish-55')).toEqual([246, 248, 251])
  expect(resolveColor(palette, '--dsw-static-neutral-bluish-310')).toEqual([184, 198, 217])
  expect(resolveColor(palette, '--dsw-static-deepseek-300')).toEqual([125, 186, 227])
})

it('resolves the dark artwork colors through the actual static palette', () => {
  expect(illustrationColors(definitions(true))).toEqual({
    background: [35, 45, 60],
    backing: [60, 71, 89],
    detail: [77, 163, 205],
    inset: [45, 56, 73],
    shadow: [45, 56, 73],
    surface: [45, 56, 73],
  })
})

it('keeps dark backing brighter than surface and surface brighter than background, with distinct details and surface-colored insets and shadows', () => {
  expectDarkLayers(definitions(true))
})

it.each([false, true])('resolves the illustration consumer names in the dark=%s palette', (dark) => {
  expectConsumerColors(illustration, definitions(dark))
})

it('rejects light static-color drift even when alias names stay unchanged', () => {
  const palette = definitions(false)
  palette.set('--dsw-static-neutral-bluish-310', 'rgb(186, 198, 217)')
  expect(() => { expect(illustrationColors(palette)).toEqual(lightColors) }).toThrow()
})

it.each([
  ['surface', 'backing'],
  ['backing', 'surface'],
  ['background', 'backing'],
  ['detail', 'surface'],
  ['inset', 'backing'],
  ['shadow', 'backing'],
])('rejects a dark %s role changed to %s', (role, target) => {
  const palette = definitions(true)
  palette.set(`${PREFIX}${role}`, `var(${PREFIX}${target})`)
  expect(() => { expectDarkLayers(palette) }).toThrow()
})

it.each([false, true])('rejects renamed consumers and missing definitions in the dark=%s palette', (dark) => {
  const palette = definitions(dark)
  const renamed = illustration.replaceAll(`${PREFIX}inset`, `${PREFIX}clock-face`)
  expect(() => { expectConsumerColors(renamed, palette) }).toThrow()
  const misspelled = illustration.replace(PREFIX, '--dsw-alias-illustation-')
  expect(() => { expectConsumerColors(misspelled, palette) }).toThrow()
  palette.delete(`${PREFIX}inset`)
  expect(() => { expectConsumerColors(illustration, palette) }).toThrow()
})

it.each(['--dsw-static-missing', `${PREFIX}inset`])('rejects an unresolved or cyclic inset reference to %s', (target) => {
  const palette = definitions(true)
  palette.set(`${PREFIX}inset`, `var(${target})`)
  expect(() => resolveColor(palette, `${PREFIX}inset`)).toThrow('Unresolved color')
})
