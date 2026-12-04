import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { expect, it } from 'vitest'
import { ICON_OUTPUT_DIRECTORY, TILE_SOURCE, renderAppIcons } from '../scripts/render-app-icons.ts'

it('ships academy artwork in every browser and install icon size', async () => {
  expect(TILE_SOURCE).toBe(resolve(ICON_OUTPUT_DIRECTORY, '../../../logo/xafa-lockup-light.png'))
  for (const { variant, png } of await renderAppIcons()) {
    const committed = await readFile(resolve(ICON_OUTPUT_DIRECTORY, variant.file))
    expect(await sharp(committed).metadata()).toMatchObject({ width: variant.size, height: variant.size })
    expect((await sharp(committed).raw().toBuffer()).equals(await sharp(png).raw().toBuffer())).toBe(true)
  }
})
