/** The academy's short name for assistive technology in every locale. */
export const zh = {
  'name': 'XAFA 设计 AI',
}

/** Locale namespace the brand registers its copy under. */
export const NS = 'brand.xafa'

/** Key set of the brand dictionary. */
export type BrandKey = keyof typeof zh

/** English copy, checked against the Chinese keys. */
export const en: Record<BrandKey, string> = { ...zh }
/** Japanese copy. */
export const ja: Record<BrandKey, string> = { ...zh }
/** Spanish copy. */
export const es: Record<BrandKey, string> = { ...zh }
/** French copy. */
export const fr: Record<BrandKey, string> = { ...zh }
/** German copy. */
export const de: Record<BrandKey, string> = { ...zh }
/** Russian copy. */
export const ru: Record<BrandKey, string> = { ...zh }
/** Portuguese copy. */
export const pt: Record<BrandKey, string> = { ...zh }
