import fs from 'node:fs'
import { createRequire } from 'node:module'
import metadata from './package.json' with { type: 'json' }

const { productName, version } = metadata
const [source, output, resourceEditor] = process.argv.slice(2)
const editor = createRequire(import.meta.url)(resourceEditor)
const executable = editor.NtExecutable.from(fs.readFileSync(source), { ignoreCert: true })
const resources = editor.NtExecutableResource.from(executable)
const icon = editor.Data.IconFile.from(fs.readFileSync(new URL('academy.ico', import.meta.url)))
for (const group of resources.entries.filter(entry => entry.type === 14)) {
  editor.Resource.IconGroupEntry.replaceIconsForResource(resources.entries, group.id, group.lang, icon.icons.map(entry => entry.data))
}
for (const info of editor.Resource.VersionInfo.fromEntries(resources.entries)) {
  for (const language of info.getAllLanguagesForStringValues()) {
    info.setStringValues(language, { ProductName: productName, FileDescription: productName,
      OriginalFilename: `${productName}.exe`, ProductVersion: version, CompanyName: '' })
  }
  info.outputToResourceEntries(resources.entries)
}
resources.outputResource(executable)
fs.writeFileSync(output, Buffer.from(executable.generate()))
