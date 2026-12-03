// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  classifyFileType, fileExtension, FileTypeIcon, type FileTypeKind,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { classifyCodeFileType } from '../src/client/code-file-types.ts'
import css from '../src/client/FileTypeIcon.module.css'

afterEach(cleanup)

describe('fileExtension', () => {
  it.each([
    ['src/README.md', 'md'],
    ['C:\\work\\REPORT.PDF', 'PDF'],
    ['.env', 'env'],
    ['settings.env', 'env'],
    ['archive.tar.gz', 'gz'],
    ['Makefile', ''],
    ['trailing.', ''],
  ])('%s → %s', (path, extension) => {
    expect(fileExtension(path)).toBe(extension)
  })
})

describe('classifyFileType', () => {
  it.each([
    ['src/index.TSX', 'react'],
    ['site/index.html', 'html'],
    ['data/export.CSV', 'excel'],
    ['data/export.tsv', 'excel'],
    ['shots/hero.png', 'image'],
    ['notes/README.MDX', 'markdown'],
    ['report.xlsm', 'excel'],
    ['report.xlsb', 'excel'],
    ['template.xltx', 'excel'],
    ['sheet.ods', 'excel'],
    ['template.ots', 'excel'],
    ['budget.numbers', 'excel'],
    ['deck.key', 'ppt'],
    ['letter.rtf', 'word'],
    ['letter.odt', 'word'],
    ['letter.pages', 'word'],
    ['report.pdf', 'pdf'],
    ['deck.pptx', 'ppt'],
    ['clip.webm', 'video'],
    ['letter.docx', 'word'],
    ['budget.xlsx', 'excel'],
    ['Makefile', 'makefile'],
    ['README', 'markdown'],
    ['.env', 'env'],
    ['settings.env', 'env'],
    ['.hidden', 'other'],
    ['notes.unknownext', 'other'],
    ['extensionless', 'other'],
    ['archive.tar/.hidden', 'other'],
  ] as [string, Exclude<FileTypeKind, 'folder'>][])('%s → %s', (path, type) => {
    expect(classifyFileType(path)).toBe(type)
  })
})

describe('Object.prototype key names', () => {
  const keys = ['constructor', '__proto__', 'toString', 'hasOwnProperty']

  it.each(keys.flatMap(key => [
    [key, 'other'],
    [`src/${key.toUpperCase()}`, 'other'],
    [`archive.${key}`, 'other'],
    [`${key}.md`, 'markdown'],
    [`${key}.ts`, 'typescript'],
  ] as [string, Exclude<FileTypeKind, 'folder'>][]))('%s → %s', (path, type) => {
    expect(classifyFileType(path)).toBe(type)
  })

  it.each(keys)('%s misses the code-file name and extension tables', (key) => {
    expect(classifyCodeFileType(key, key)).toBeNull()
    expect(classifyCodeFileType(key, 'ts')).toBe('typescript')
  })

  it.each(keys.flatMap(key => [key, `notes.${key}`]))('%s renders the generic file glyph', (path) => {
    const { container } = render(<FileTypeIcon path={path} />)
    expect(container.querySelector('svg')!.classList.contains(css.other!)).toBe(true)
  })
})

describe('FileTypeIcon', () => {
  const types: FileTypeKind[] = [
    'code', 'excel', 'folder', 'html', 'image', 'markdown', 'other', 'pdf', 'ppt', 'video', 'word',
  ]

  it.each(types)('%s renders a distinct aria-hidden svg without literal colors', (type) => {
    const { container } = render(<FileTypeIcon kind={type} />)
    const svg = container.querySelector('svg')!
    expect(svg).not.toBeNull()
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.classList.contains(css.icon!)).toBe(true)
    expect(svg.getAttribute('data-file-type')).toBe(type)
    const markup = container.innerHTML
    expect(markup).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    const paints = [...container.querySelectorAll('[fill], [stroke]')].flatMap(node =>
      ['fill', 'stroke'].map(attribute => node.getAttribute(attribute)).filter(value => value !== null),
    )
    expect(paints).toContain('currentColor')
    expect(paints.every(value => [
      'currentColor', 'none', 'var(--dsw-static-neutral-00)', 'var(--dsw-static-neutral-400)',
    ].includes(value))).toBe(true)
  })

  it.each(types)('%s has an unfilled rounded file frame', (type) => {
    const svg = render(<FileTypeIcon kind={type} />).container.querySelector('svg')!
    expect(svg.getAttribute('fill')).toBe('none')
    expect(svg.getAttribute('stroke-linecap')).toBe('round')
    expect(svg.querySelector('path')!.getAttribute('class')).toBe(css.frame)
    expect(svg.querySelector('[fill], [transform]')).toBeNull()
  })

  it('draws one distinct glyph for every category', () => {
    const paths = types.map((type) => {
      const { container } = render(<FileTypeIcon kind={type} />)
      return [...container.querySelectorAll('path')].map(path => path.getAttribute('d')).join('|')
    })
    expect(new Set(paths).size).toBe(types.length)
  })

  it('keeps the generic file glyph without an invented center mark', () => {
    const { container } = render(<FileTypeIcon kind="other" />)
    expect(container.querySelector('[data-file-type-mark]')).toBeNull()
  })

  it('classifies the path by default and forwards size and className', () => {
    const inferred = render(<FileTypeIcon path="report.pdf" />)
    const explicit = render(<FileTypeIcon kind="pdf" />)
    expect(inferred.container.innerHTML).toBe(explicit.container.innerHTML)
    expect(inferred.container.querySelector('svg')!.getAttribute('width')).toBe('28')

    const sized = render(<FileTypeIcon path="photo.png" size={20} className="x" />)
    const svg = sized.container.querySelector('svg')!
    expect(svg.getAttribute('width')).toBe('20')
    expect(svg.getAttribute('height')).toBe('20')
    expect(svg.classList.contains('x')).toBe(true)
  })
})
