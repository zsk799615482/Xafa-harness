import type { ReactNode } from 'react'
import { ICON_MEDIUM_STROKE, ICON_REGULAR_STROKE } from './icons/index.tsx'
import { SHIELD_OUTLINE_PATH } from './icons/artwork.ts'
import { LineArtwork } from './icons/shared-artwork.tsx'
import type { IconProps } from './icons/props.ts'

const permissionPaths = {
  read: `${SHIELD_OUTLINE_PATH}M5.6 8l1.6 1.6 3.4-3.5`,
  write: 'M8.1 14.2C4.8 12.8 2.4 10.6 2.4 7.5V4L8 1.8 13.6 4v2M8.5 13.8l.5-2.2 3.5-4 1.8 1.6-3.5 4Z',
  full: `${SHIELD_OUTLINE_PATH}M6.2 8.3a1.4 1.4 0 1 1 2 .1l1.9 1.9m-.9-.9.9-.9`,
  review: `${SHIELD_OUTLINE_PATH}M5.1 8q2.9-4 5.8 0-2.9 3.9-5.8 0ZM8 7.9v.1`,
}

/**
 * Render the read-only permission icon for the regular slot.
 * @param props - Size and optional class.
 * @returns The regular decorative permission glyph.
 */
export function PermissionIconReadOnlyRegular(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.read} strokeWidth={ICON_REGULAR_STROKE} />
}

/**
 * Render the read-only permission icon for the medium slot.
 * @param props - Size and optional class.
 * @returns The medium decorative permission glyph.
 */
export function PermissionIconReadOnlyMedium(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.read} strokeWidth={ICON_MEDIUM_STROKE} />
}

/**
 * Render the workspace-write permission icon for the regular slot.
 * @param props - Size and optional class.
 * @returns The regular decorative permission glyph.
 */
export function PermissionIconWorkspaceWriteRegular(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.write} strokeWidth={ICON_REGULAR_STROKE} />
}

/**
 * Render the workspace-write permission icon for the medium slot.
 * @param props - Size and optional class.
 * @returns The medium decorative permission glyph.
 */
export function PermissionIconWorkspaceWriteMedium(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.write} strokeWidth={ICON_MEDIUM_STROKE} />
}

/**
 * Render the full-access permission icon for the regular slot.
 * @param props - Size and optional class.
 * @returns The regular decorative permission glyph.
 */
export function PermissionIconFullAccessRegular(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.full} strokeWidth={ICON_REGULAR_STROKE} />
}

/**
 * Render the full-access permission icon for the medium slot.
 * @param props - Size and optional class.
 * @returns The medium decorative permission glyph.
 */
export function PermissionIconFullAccessMedium(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.full} strokeWidth={ICON_MEDIUM_STROKE} />
}

/**
 * Render the auto-review permission icon for the regular slot.
 * @param props - Size and optional class.
 * @returns The regular decorative permission glyph.
 */
export function PermissionIconAutoReviewRegular(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.review} strokeWidth={ICON_REGULAR_STROKE} />
}

/**
 * Render the auto-review permission icon for the medium slot.
 * @param props - Size and optional class.
 * @returns The medium decorative permission glyph.
 */
export function PermissionIconAutoReviewMedium(props: IconProps): ReactNode {
  return <LineArtwork {...props} path={permissionPaths.review} strokeWidth={ICON_MEDIUM_STROKE} />
}
