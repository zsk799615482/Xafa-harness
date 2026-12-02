/** The embedded type faces remain self-contained in the packaged Web application. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const stylesheet = (file: string): string => readFileSync(new URL(`../src/styles/${file}`, import.meta.url), 'utf8')

/** Weights declared for one family, in source order. */
function faceWeights(css: string, family: string): number[] {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)]
    .map(block => block[1]!)
    .filter(face => face.includes(`font-family: '${family}'`))
    .map(face => Number(/font-weight: (\d+)/.exec(face)![1]))
}

describe('embedded type faces', () => {
  it('ships every local WOFF2 the stylesheet references', () => {
    const css = stylesheet('brand-font.css')
    expect(css).not.toMatch(/url\(https?:/)
    const files = [...css.matchAll(/url\(\.\/([^)]*\.woff2)\)/g)].map(match => match[1]!)
    expect(files).toHaveLength(8)
    for (const file of files) {
      const font = readFileSync(new URL(`../src/styles/${file}`, import.meta.url))
      expect(font.readUInt32BE(0), file).toBe(0x774f4632)
    }
  })

  it('declares the three families at the weights the type scale uses', () => {
    const css = stylesheet('brand-font.css')
    expect(faceWeights(css, 'HarmonyOS Sans SC')).toEqual([300, 400, 500])
    expect(faceWeights(css, 'Geist')).toEqual([300, 400, 500])
    expect(faceWeights(css, 'JetBrains Mono')).toEqual([400, 500])
    expect(css).toContain('font-style: normal')
    expect(css).toContain('font-display: swap')
  })

  it('ships the redistribution license of each embedded family', () => {
    expect(stylesheet('HarmonyOS-Sans-LICENSE.txt')).toContain('HarmonyOS Sans Fonts License Agreement')
    expect(stylesheet('Geist-OFL.txt')).toContain('Copyright (c) 2023 Vercel')
    expect(stylesheet('JetBrains-Mono-OFL.txt')).toContain('SIL Open Font License, Version 1.1')
  })

  it('publishes the stylesheet with the packaged faces', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      files: string[]
      exports: Record<string, unknown>
    }
    expect(manifest.files).toContain('lib/styles')
    expect(manifest.exports['./brand-font.css']).toBe('./lib/styles/brand-font.css')
  })
})
