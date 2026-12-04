import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

export const TILE_SOURCE = fileURLToPath(new URL('../../../logo/xafa-lockup-light.png', import.meta.url))
export const ICON_OUTPUT_DIRECTORY = fileURLToPath(new URL('../public/', import.meta.url))
export const APP_ICON_VARIANTS = [
  { file: 'favicon.png', size: 32, maskable: false },
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: true },
] as const

export async function renderAppIcons() {
  return Promise.all(APP_ICON_VARIANTS.map(async (variant) => {
    const inset = variant.maskable ? Math.ceil(variant.size * 0.18) : 0
    const size = variant.size - inset * 2
    const image = sharp(TILE_SOURCE).resize(size, size, { fit: 'contain', background: '#ffffff' })
    const png = await (inset === 0 ? image : image.flatten({ background: '#ffffff' }).extend({
      top: inset, bottom: inset, left: inset, right: inset, background: '#ffffff',
    })).png().toBuffer()
    return { variant, png }
  }))
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) {
  for (const { variant, png } of await renderAppIcons()) {
    await writeFile(resolve(ICON_OUTPUT_DIRECTORY, variant.file), png)
    if (variant.file === 'favicon.png') {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><image width="32" height="32" href="data:image/png;base64,${png.toString('base64')}"/></svg>\n`
      for (const file of ['favicon.svg', 'favicon-dark.svg']) await writeFile(resolve(ICON_OUTPUT_DIRECTORY, file), svg)
    }
  }
}
