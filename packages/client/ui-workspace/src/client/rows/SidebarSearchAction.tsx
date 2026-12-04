import { IconSearchOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { WorkspaceBrowserProps } from '../contract/slots.ts'

/** Open the existing workspace search field from the upper command island. */
export function SidebarSearchAction({ requestSearch, t }: Pick<WorkspaceBrowserProps, 'requestSearch' | 't'>) {
  return <button type="button" data-sidebar-search-launcher onClick={requestSearch} aria-label={t('search.sessions.aria')}>
    <IconSearchOutlineRegular size={17} /><span>{t('search')}</span>
  </button>
}
