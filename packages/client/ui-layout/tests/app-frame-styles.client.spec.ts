/** Frame column surfaces: the sidebar track paints nothing and the light field sits behind every column. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('../src/client/AppFrame.module.css', import.meta.url)), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, ' ')

/**
 * Read the first rule for an exact selector, independently of CSS-module names.
 * @param selector - Selector whose declarations are inspected.
 * @param declaration - Optional declaration fragment for selectors with multiple rules.
 * @returns Whitespace-normalized declarations, or undefined when absent.
 */
function rule(selector: string, declaration = ''): string | undefined {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selectors = '', body = '']) => [selectors, body.trim().replace(/\s+/g, ' ')] as const)
    .find(([selectors, body]) => body.includes(declaration) && selectors.split(',').some(value => value.trim() === selector))?.[1]
}

/**
 * The body of every block of one at-rule.
 * @param prelude - The at-rule text before its block.
 * @returns The concatenated block bodies.
 */
function atRule(prelude: string): string {
  return [...css.matchAll(new RegExp(`${prelude.replace(/[()]/g, '\\$&')} \\{([\\s\\S]*?)\\n\\}`, 'gu'))].map(([, body]) => body).join(' ')
}

describe('AppFrame.module.css', () => {
  it('limits optical displacement to documents with a mounted filter and normal transparency', () => {
    expect(rule(':global(body[data-xafa-liquid-edge])')).toContain("url('#xafa-glass-edge')")
    expect(rule(':global(body[data-xafa-liquid-edge])')).toContain("--dsh-sidebar-optics: url('#xafa-sidebar-edge')")
    expect(atRule('@media (prefers-reduced-transparency: reduce)')).toContain(':global(body[data-xafa-liquid-edge]) { --dsh-liquid-optics: none; }')
  })

  it('leaves the sidebar track unpainted so the panel gap shows the light field', () => {
    expect(rule('.sidebarCol')).not.toMatch(/background|border/u)
    expect(css).not.toMatch(/\.sidebarCol[^{]*\{[^}]*background/u)
    expect(css).not.toContain('--dsh-sidebar-fullscreen-fill')
  })

  it('extends the resting expanded track clip so the panel shadow is not cut', () => {
    expect(rule('.frame:not([data-animating]):not([data-sidebar-collapsed]) .sidebarCol')).toBe('overflow: clip; overflow-clip-margin: 48px;')
  })

  it('paints the light field below every column inside the frame stacking context', () => {
    expect(rule('.frame')).toContain('isolation: isolate;')
    expect(rule('.lightField')).toContain('z-index: -1;')
    expect(rule('.lightField')).toContain('opacity: var(--dsw-lightfield-opacity);')
    expect(atRule('@media (prefers-reduced-motion: reduce)').replace(/\s+/g, ' ')).toContain('.lightField > span { animation: none; }')
  })
})
