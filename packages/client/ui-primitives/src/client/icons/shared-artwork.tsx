/** Inline drawings for reference and link glyphs, independent of theme icon substitutions. */
import { ICON_ARTWORK } from './artwork.ts'
import type { IconProps } from './props.ts'

interface LineArtworkProps extends IconProps {
  readonly strokeWidth: number
  readonly path: string
}

/**
 * Render an inline 16-unit line drawing at its caller's display size.
 * @param props - Static path, CSS stroke width, dimensions and placement.
 * @returns Decorative current-color SVG.
 */
export function LineArtwork({ size = 16, className, strokeWidth, path }: LineArtworkProps) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} aria-hidden="true">
      <path vectorEffect="non-scaling-stroke" d={path} />
    </svg>
  )
}

function glyphArtwork(path: string, defaultSize = 16) {
  return ({ size = defaultSize, ...props }: Omit<LineArtworkProps, 'path'>) => <LineArtwork {...props} size={size} path={path} />
}

/** Session-reference bubble and its two text lines. */
export const ChatLinesOutlineArtwork = glyphArtwork(ICON_ARTWORK['queue-outline'].path)
/** Longitude and equator for unbranded web links. */
export const GlobeOutlineArtwork = glyphArtwork(ICON_ARTWORK['globe-outline'].path, 14)
/** Code delimiters for source-file references. */
export const CodeBracketsArtwork = glyphArtwork(ICON_ARTWORK['inspect-outline'].path, 14)
/** Lined sheet for document references. */
export const BrowseOutlineArtwork = glyphArtwork(ICON_ARTWORK['browse-outline'].path)
/** Tabbed folder for directory references. */
export const FolderCloseArtwork = glyphArtwork(ICON_ARTWORK['folder-close'].path)
