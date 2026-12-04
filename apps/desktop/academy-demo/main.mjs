import { app, BrowserWindow, dialog, Menu } from 'electron'
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { createInterface } from 'node:readline'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import metadata from './package.json' with { type: 'json' }

const directory = path.dirname(fileURLToPath(import.meta.url))
const { productName } = metadata

const appId = 'cn.xafa.design.academy.demo'
app.setAppUserModelId(appId)
let backend
let mainWindow
let closing = false

function startWorkspace() {
  const runtime = path.join(process.resourcesPath, 'workspace')
  const data = path.join(app.getPath('userData'), 'workspace')
  mkdirSync(data, { recursive: true })
  backend = spawn(path.join(process.resourcesPath, 'node.exe'), [path.join(runtime, 'lib', 'bin.js'), 'web', '--host', '127.0.0.1', '--port', '0', '--no-open'], {
    cwd: data, env: { ...process.env, DSH_HOME: data }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  })
  backend.stderr.resume()
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('工作台启动超时。')), 360000)
    backend.once('error', error => { clearTimeout(timer); reject(error) })
    backend.once('exit', code => {
      clearTimeout(timer)
      if (closing) return
      const error = new Error(`工作台进程已退出（${code}）。`)
      if (mainWindow && mainWindow.webContents.getURL().startsWith('http:')) { dialog.showErrorBox(productName, error.message); app.quit() }
      else reject(error)
    })
    const output = createInterface({ input: backend.stdout })
    output.on('line', line => {
      const match = /^dsh web: (http:\/\/127\.0\.0\.1:\d+\/\S*)$/.exec(line)
      if (match) { clearTimeout(timer); resolve(new URL(match[1])) }
    })
  })
}

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { mainWindow?.restore(); mainWindow?.focus() })
  app.on('before-quit', () => {
    closing = true
    if (backend?.pid && backend.exitCode === null) {
      spawnSync(path.join(process.env.SystemRoot, 'System32', 'taskkill.exe'), ['/PID', String(backend.pid), '/T', '/F'], { windowsHide: true })
    }
  })
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    mainWindow = new BrowserWindow({ width: 1440, height: 900, minWidth: 900, minHeight: 600, title: productName,
      icon: path.join(directory, 'academy.ico'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
    })
    mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    mainWindow.on('page-title-updated', event => event.preventDefault())
    await mainWindow.loadFile(path.join(directory, 'startup.html'))
    const address = await startWorkspace()
    mainWindow.webContents.on('will-navigate', (event, url) => { if (new URL(url).origin !== address.origin) event.preventDefault() })
    await mainWindow.loadURL(address.href)
  }).catch(error => { dialog.showErrorBox(productName, error.message); app.quit() })
  app.on('window-all-closed', () => app.quit())
}
