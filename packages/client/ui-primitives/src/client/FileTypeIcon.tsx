import type { ReactNode } from 'react'
import clsx from 'clsx'
import { CodeFileIcon } from './CodeFileIcon.tsx'
import {
  classifyCodeFileType, isCodeFileType, type CodeFileType, type FileTypeProjectContext,
} from './code-file-types.ts'
import type { IconProps } from './icons/props.ts'
import css from './FileTypeIcon.module.css'

/** File categories with distinct 28px glyphs. */
export type FileType =
  | CodeFileType
  | 'code'
  | 'excel'
  | 'folder'
  | 'html'
  | 'image'
  | 'markdown'
  | 'other'
  | 'pdf'
  | 'ppt'
  | 'video'
  | 'word'

/** Compatibility name for consumers that pass an already resolved category. */
export type FileTypeKind = FileType

type ClassifiedFileType = Exclude<FileType, 'folder'>
type TraditionalFileType = Exclude<FileType, CodeFileType>

export type { CodeFileType, FileTypeProjectContext } from './code-file-types.ts'

/** Props for {@link FileTypeIcon}: either a path to classify or an already resolved kind. */
export type FileTypeIconProps = IconProps & (
  | {
    /** File path or name to classify. */
    readonly path: string
    /** Optional project-file snapshot for context-sensitive code icons such as Flutter. */
    readonly context?: FileTypeProjectContext | undefined
  }
  | {
    /** Explicit category for callers that already resolved the file type. */
    readonly kind: FileTypeKind
  }
)

// Maps, not objects: a basename or extension equal to an `Object.prototype` key
// (`constructor`, `__proto__`) must miss instead of resolving the inherited member.
const EXTENSION_TYPES: ReadonlyMap<string, ClassifiedFileType> = new Map(Object.entries({
  scss: 'code',
  sass: 'code',
  less: 'code',
  vue: 'code',
  svelte: 'code',
  astro: 'code',
  bat: 'code',
  cmd: 'code',
  csv: 'excel',
  tsv: 'excel',
  html: 'html',
  htm: 'html',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  svg: 'image',
  webp: 'image',
  avif: 'image',
  bmp: 'image',
  ico: 'image',
  tif: 'image',
  tiff: 'image',
  heic: 'image',
  heif: 'image',
  md: 'markdown',
  mdx: 'markdown',
  markdown: 'markdown',
  pdf: 'pdf',
  ppt: 'ppt',
  pptx: 'ppt',
  key: 'ppt',
  mp4: 'video',
  mov: 'video',
  m4v: 'video',
  webm: 'video',
  mkv: 'video',
  avi: 'video',
  mpg: 'video',
  mpeg: 'video',
  doc: 'word',
  docx: 'word',
  rtf: 'word',
  odt: 'word',
  pages: 'word',
  xls: 'excel',
  xlsx: 'excel',
  xlsm: 'excel',
  xlsb: 'excel',
  xlt: 'excel',
  xltx: 'excel',
  xltm: 'excel',
  ods: 'excel',
  ots: 'excel',
  fods: 'excel',
  numbers: 'excel',
}))

const NAME_TYPES: ReadonlyMap<string, ClassifiedFileType> = new Map(Object.entries({
  changelog: 'markdown',
  contributing: 'markdown',
  readme: 'markdown',
}))

function basename(path: string): string {
  return path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1)
}

/**
 * Extract the final suffix from a file path without changing its case.
 * A leading dot starts a suffix, while a missing or trailing dot returns an empty string.
 * @param path - File path or basename using either path separator.
 * @returns The characters after the basename's final dot.
 */
export function fileExtension(path: string): string {
  const name = basename(path)
  const dot = name.lastIndexOf('.')
  return dot < 0 ? '' : name.slice(dot + 1)
}

/**
 * Classify a file path or name for file-card presentation.
 * Matching is case-insensitive and applies code filename rules before extension rules;
 * unknown names fall back to `other`.
 * @param path - File path or basename using either path separator.
 * @param context - Optional project files used by context-sensitive code mappings.
 * @returns The file's closed presentation category.
 */
export function classifyFileType(
  path: string,
  context?: FileTypeProjectContext,
): ClassifiedFileType {
  const name = basename(path).toLowerCase()
  const extension = fileExtension(name).toLowerCase()
  return classifyCodeFileType(name, extension, context)
    ?? NAME_TYPES.get(name)
    ?? EXTENSION_TYPES.get(extension)
    ?? 'other'
}

const sheetFrame = 'M5.3 2.5h11.8l5.6 5.6V24q0 1.5-1.5 1.5H6.8q-1.5 0-1.5-1.5ZM16.7 3v5.5h5.4'
const folderFrame = 'M2.3 7.3q0-1.4 1.4-1.4h5l2.8 2.7h12.8q1.4 0 1.4 1.4v10.5q0 1.4-1.4 1.4H3.7q-1.4 0-1.4-1.4Z'
const fileMarks = {
  code: ['M11 13.1 8.3 16l2.7 2.9', 'M17 13.1l2.7 2.9-2.7 2.9', 'M15 12l-2 8'],
  excel: ['M8.7 12.2h10.6v8.1H8.7ZM8.8 15.1h10.4m-6.6.1v4.9'],
  folder: ['M3 11.6h8.7l1.5-1.3'],
  html: ['M11.7 12.4 8.1 16l3.6 3.6m4.6-7.2 3.6 3.6-3.6 3.6'],
  image: ['M8.6 19.4l3.5-4 3.3 3.1 1.7-1.6 2.3 2.5M16.9 12.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z'],
  markdown: ['M8.1 19v-6.1l3 3.3 3-3.3V19m3.7-6.1V19m-2-2.2 2 2.2 2-2.2'],
  other: [],
  pdf: ['M9 19.8c3.1-3.2 4.1-7.5 3.7-8.2-1.8-2 0 6.8 6 6.8 2.6 0-.8-4.2-9.7 1.4Z'],
  ppt: ['M8.8 12h10.4v6.8H8.8ZM14 19v2m-2 .9 2-1 2 1M11.3 16.7l2-2 1.7 1.2 1.8-1.4'],
  video: ['M11 12.4v7.4l7-3.7Z'],
  word: ['M8.3 13.1h10.8m-10.8 3h10.8m-10.8 3H15'],
} satisfies Record<TraditionalFileType, readonly string[]>

function glyph(type: TraditionalFileType, size: number, className: string): ReactNode {
  const marks = fileMarks[type]
  return (
    <svg width={size} height={size} className={className} data-file-type={type} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path className={css.frame} d={type === 'folder' ? folderFrame : sheetFrame} />
      {marks.length > 0 && <g data-file-type-mark>{marks.map(path => <path key={path} d={path} />)}</g>}
    </svg>
  )
}

/**
 * Render a decorative file-type glyph for a path or an explicitly resolved kind.
 * @param props - Path or kind selection, optional project context, size, and CSS class.
 * @returns The line-drawn category SVG; the caller owns the accessible name and may override
 * the color through `--dsh-file-type-icon-color`.
 */
export function FileTypeIcon(props: FileTypeIconProps): ReactNode {
  const { size = 28, className } = props
  const resolvedType = 'path' in props
    ? classifyFileType(props.path, props.context)
    : props.kind
  return isCodeFileType(resolvedType)
    ? <CodeFileIcon type={resolvedType} size={size} className={className} />
    : glyph(resolvedType, size, clsx(css.icon, resolvedType === 'other' && css.other, className))
}
