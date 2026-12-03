/** Shared Button geometry and inset stroke declarations. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('../src/client/Button.module.css', import.meta.url)), 'utf8')

function declarations(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rule = new RegExp(`\\.${escaped}\\s*\\{([^}]*)\\}`).exec(css)
  if (rule === null) throw new Error(`Button.module.css has no .${selector} rule`)
  return rule[1] ?? ''
}

describe('Button styles', () => {
  it('paints one inset stroke on the frosted secondary button', () => {
    const outline = declarations('outline')
    expect(outline).toContain('border: 0.5px solid transparent;')
    expect(outline).toContain('background: var(--dsw-material-fill-f2)')
    expect(outline).toContain('box-shadow: inset 0 0 0 1px var(--dsh-button-outline-color, var(--dsw-material-stroke-f2))')
  })

  it('limits the inset stroke to outlined buttons', () => {
    for (const selector of ['button', 'primary', 'ghost:hover:not(:disabled)', 'toolbar']) {
      expect(declarations(selector)).not.toContain('box-shadow')
    }
    expect(declarations('outline:hover:not(:disabled)')).not.toContain('box-shadow')
  })

  it('keeps the shared medium and small control heights', () => {
    expect(declarations('md')).toContain('height: 36px;')
    expect(declarations('sm')).toContain('height: 28px;')
  })
})
