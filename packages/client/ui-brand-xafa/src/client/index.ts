/** XAFA artwork and titles for the sidebar and blank workspace. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { XafaBrandMark, XafaBrandName } from './Brand.tsx'
import { HeroBrand, HomeTitle } from './HeroBrand.tsx'
import * as locales from './locales.ts'
import type { BrandKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Accessible short name of the academy brand. */
    'brand.xafa': BrandKey
  }
}

/** Services that own slot contributions and localized copy. */
export const inject = ['slots', 'locale']

/**
 * Register the sidebar identity and blank workspace branding.
 * Each occupant waits on its declaration, so activation order against the declaring plugins does not matter.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(locales.NS, {
    zh: locales.zh,
    en: locales.en,
    ja: locales.ja,
    es: locales.es,
    fr: locales.fr,
    de: locales.de,
    ru: locales.ru,
    pt: locales.pt,
  }), 'ui-brand-xafa: brand copy')
  ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
    name: 'conversation.hero.brand.mark',
  }, HeroBrand))
  ctx.slots.inject('conversation.hero.brand.title', () => ctx.slots.register({
    name: 'conversation.hero.brand.title',
    locale: 'common',
  }, HomeTitle))
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark', locale: locales.NS }, XafaBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, XafaBrandName)
    }))
}
