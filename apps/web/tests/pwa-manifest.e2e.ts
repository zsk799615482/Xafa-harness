import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import { renderAppIcons } from '../scripts/render-app-icons.ts'

const DIST_ROOT = fileURLToPath(new URL('../dist/', import.meta.url))

it('ships the academy name and artwork in the built Web entry', async () => {
  const manifest = JSON.parse(await readFile(join(DIST_ROOT, 'manifest.webmanifest'), 'utf8'))
  expect(manifest).toMatchObject({ name: '西安美术学院设计艺术学院AI教学教务系统', short_name: '西安美术学院设计艺术学院AI教学教务系统', start_url: './', scope: './', display: 'standalone' })
  expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual(['icon-192.png', 'icon-512.png', 'icon-maskable-512.png'])
  const html = await readFile(join(DIST_ROOT, 'index.html'), 'utf8')
  expect(html).toContain('href="./favicon.png"')
  expect(html).toContain('name="apple-mobile-web-app-title" content="西安美术学院设计艺术学院AI教学教务系统"')
  for (const { variant, png } of await renderAppIcons()) expect((await readFile(join(DIST_ROOT, variant.file))).equals(png)).toBe(true)
})
