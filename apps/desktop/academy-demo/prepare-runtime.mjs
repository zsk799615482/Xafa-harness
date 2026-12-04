import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const runtime = path.resolve(process.argv[2])
const files = execFileSync('rg', ['--files', '-g', 'package.json', 'packages', 'vendor', 'native', 'apps'], {
  cwd: root,
  encoding: 'utf8',
}).trim().split(/\r?\n/)
const sources = new Map(files.map(file => {
  const manifestPath = path.join(root, file)
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  return [manifest.name, { manifest, directory: path.dirname(manifestPath) }]
}))
const packages = fs.readdirSync(path.join(runtime, 'node_modules/@deepseek-ai')).map(name => `@deepseek-ai/${name}`)
const checked = new Set()

for (const name of packages) {
  if (checked.has(name)) continue
  checked.add(name)
  const directory = path.join(runtime, 'node_modules', name)
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'))
  for (const dependency of Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies })) {
    const source = sources.get(dependency)
    if (!source) continue
    const destination = path.join(runtime, 'node_modules', dependency)
    if (!fs.existsSync(path.join(destination, 'package.json'))) {
      fs.mkdirSync(destination, { recursive: true })
      const entries = new Set(['package.json', 'LICENSE', 'LICENSE.md', 'README.md'])
      for (const pattern of source.manifest.files ?? ['lib', 'locale', 'cordis.yml']) {
        for (const entry of fs.globSync(pattern, { cwd: source.directory })) entries.add(entry)
      }
      for (const entry of entries) {
        const sourcePath = path.join(source.directory, entry)
        if (fs.existsSync(sourcePath)) fs.cpSync(sourcePath, path.join(destination, entry), { recursive: true })
      }
      console.log(`Added ${dependency}`)
    }
    packages.push(dependency)
  }
}

const manifestPaths = [path.join(runtime, 'package.json'), ...[...checked].map(name => path.join(runtime, 'node_modules', name, 'package.json'))]
for (const manifestPath of manifestPaths) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  let changed = false
  for (const section of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
    for (const [name, version] of Object.entries(manifest[section] ?? {})) {
      const source = sources.get(name)
      if (source && version.includes('file:')) {
        manifest[section][name] = source.manifest.version
        changed = true
      }
    }
  }
  if (changed) fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
}
