/** Shortcut controls use the same replaceable icons as their corresponding actions. */
import { IconCheckCircleOutlineRegular, IconEditOutlineRegular, IconWarningOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives/client'

/**
 * Render the edit action or recorder feedback.
 * @param props - Action or status and its semantic foreground class.
 * @returns Decorative SVG; the shortcut row owns the accessible name.
 */
export function ShortcutIcon({ kind, className }: { kind: 'edit' | 'error' | 'success'; className?: string | undefined }) {
  if (kind === 'error') return <IconWarningOutlineRegular size={16} className={className} />
  if (kind === 'success') return <IconCheckCircleOutlineRegular size={16} className={className} />
  return <IconEditOutlineRegular size={12} className={className} />
}
