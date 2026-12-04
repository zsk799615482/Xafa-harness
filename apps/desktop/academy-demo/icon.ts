import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { packIco } from '../scripts/render-tray-icon.ts'

const source = new URL('../../../logo/xafa-lockup-light.png', import.meta.url)
const artwork = await sharp(fileURLToPath(source)).png().toBuffer()
const entries = await Promise.all([16, 20, 24, 32, 40, 48, 64, 128, 256].map(async size => ({
  size, png: await sharp(artwork).resize(size, size, { fit: 'contain', background: '#ffffff00' }).png().toBuffer(),
})))
await writeFile(new URL('academy.ico', import.meta.url), packIco(entries))
await writeFile(new URL('academy-logo.png', import.meta.url), artwork)
