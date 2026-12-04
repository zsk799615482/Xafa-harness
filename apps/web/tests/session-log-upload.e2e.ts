/** Exercise the academy Web profile against a local model server. */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { expect, it, onTestFinished } from 'vitest'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { startMockLlmServer } from '@deepseek-ai/dsh-llm-mock-server'
import { launchWebScaffold, webSnapshotMode } from './scaffold.ts'
import { chromiumOptions, connectFreshWorkspace, newEnglishPage, openSettings } from './support.ts'

it.skipIf(webSnapshotMode() === 'record')('keeps local conversations without sending logs even when old preferences enable upload', async () => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-upload-browser-'))
  onTestFinished(() => rm(root, { recursive: true, force: true }))
  const server = await startMockLlmServer({ sequence: ['success', 'success'], successText: 'UPLOAD_SETTING_DONE' })
  onTestFinished(() => server.close())
  const key = credentialRef('DSH_UPLOAD_BROWSER_KEY')
  const overlay = join(root, 'upload.yml')
  await writeFile(overlay, JSON.stringify([
    { id: 'llm-deepseek', config: { baseURL: server.baseURL, apiKeyEnv: key } },
    { id: 'ui-layout', config: { launchGate: true } },
    { id: 'session-log-deepseek', config: { enabled: true } },
    { id: 'plugin-package-inventory-deepseek', config: { enabled: true } },
    { id: 'agent-default-model', config: { provider: 'deepseek-official', model: 'deepseek-v4-flash' } },
  ]))
  const scaffold = await launchWebScaffold({ deepSeekMissingCredential: true, extraOverlayPath: overlay })
  onTestFinished(() => scaffold.close())
  await scaffold.ctx.credentials.set(key, 'upload-browser-test-key')
  const browser = await chromium.launch(chromiumOptions())
  onTestFinished(() => browser.close())
  const page = await newEnglishPage(browser)
  await page.goto(scaffold.authenticatedUrl)
  const password = page.locator('input[type=password]')
  await password.waitFor()
  expect(await page.title()).toContain('XAFA')
  expect(await page.locator('[data-dsh-boot-spinner]').count()).toBe(0)
  await page.locator('form input:not([type=password])').first().fill('xafa')
  await password.fill('xafa2026')
  await page.locator('form button[type=submit]').click()
  const homeBrand = page.locator('[data-xafa-hero-brand]')
  await homeBrand.waitFor()
  expect(await homeBrand.locator('img:visible').count()).toBe(2)
  expect(await homeBrand.locator('svg').count()).toBe(0)
  await connectFreshWorkspace(page, scaffold.workspaceCwd)
  const input = page.locator('[data-composer-input]').first()
  const send = async (text: string) => {
    const settled = scaffold.whenTurnSettled()
    await input.fill(text)
    await input.press('Enter')
    return settled
  }
  const sessionId = await send('academy-first-turn')
  await page.reload()
  await openSettings(page, 'en')
  expect(await page.getByRole('switch', { name: 'Upload session log when using the official model API' }).count()).toBe(0)
  expect(await page.getByRole('dialog', { name: 'Settings' }).innerText()).not.toMatch(/DeepSeek|\bDSH\b|Harness/i)
  await page.keyboard.press('Escape')
  expect(await send('academy-follow-up')).toBe(sessionId)
  expect(server.requests).toHaveLength(2)
  for (const request of server.requests) {
    expect(request.body).not.toHaveProperty('dsh_session_log')
    expect(request.body).not.toHaveProperty('dsh_plugin_packages')
  }
})
