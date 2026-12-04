import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { packIco } from './render-tray-icon.ts'

const artwork = await sharp(fileURLToPath(new URL('../../../logo/xafa-lockup-light.png', import.meta.url))).png().toBuffer()
const darkArtwork = await sharp(fileURLToPath(new URL('../../../logo/xafa-lockup-dark.png', import.meta.url))).png().toBuffer()
await writeFile(new URL('../renderer/assets/xafa-lockup-light.png', import.meta.url), artwork)
await writeFile(new URL('../renderer/assets/xafa-lockup-dark.png', import.meta.url), darkArtwork)
const entries = await Promise.all([16, 20, 24, 32, 40, 48, 64, 128, 256].map(async size => ({
  size, png: await sharp(artwork).resize(size, size, { fit: 'contain', background: '#ffffff00' }).png().toBuffer(),
})))
const icon = packIco(entries)
await writeFile(new URL('../resources/icon-windows.ico', import.meta.url), icon)
await writeFile(new URL('../resources/tray-windows.ico', import.meta.url), icon)
await sharp(artwork).resize(1024, 1024, { fit: 'contain', background: '#ffffff00' }).png()
  .toFile(fileURLToPath(new URL('../resources/icon-windows.png', import.meta.url)))
for (const [name, width, height, image, background] of [
  ['brand', 600, 196, artwork, '#ffffff'],
  ['brand-2x', 1200, 392, artwork, '#ffffff'],
  ['brand-dark', 600, 196, darkArtwork, '#151517'],
  ['brand-dark-2x', 1200, 392, darkArtwork, '#151517'],
  ['uninstaller-sidebar', 164, 314, artwork, '#ffffff'],
] as const) {
  const logo = await sharp(image).resize(Math.round(width * 0.88), Math.round(height * 0.88), {
    fit: 'inside',
  }).png().toBuffer()
  await sharp({ create: { width, height, channels: 4, background } }).composite([{ input: logo, gravity: 'center' }]).png()
    .toFile(fileURLToPath(new URL(`../installer/assets/${name}.png`, import.meta.url)))
}
