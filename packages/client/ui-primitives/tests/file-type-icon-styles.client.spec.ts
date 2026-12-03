/** FileTypeIcon's default per-category palette as CSS text. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('../src/client/FileTypeIcon.module.css', import.meta.url)), 'utf8')

describe('FileTypeIcon.module.css', () => {
  it('pairs adaptive academy ink with a glacier accent and retains the caller color override', () => {
    expect(css).toContain('color: var(--dsh-file-type-icon-color, var(--dsw-alias-brand-primary))')
    expect(css).toContain('color-mix(in srgb, currentColor 65%, var(--dsw-alias-illustration-detail))')
    expect(css).toContain('var(--dsh-file-type-icon-color, var(--dsw-alias-label-secondary))')
  })
})
