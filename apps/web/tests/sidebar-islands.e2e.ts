import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { launchWebScaffold, seedSession } from './scaffold.ts'

it('keeps the three Web sidebar actions reachable above the workspace list and tools below it', async () => {
  const scaffold = await launchWebScaffold({})
  const browser = await chromium.launch()
  try {
    const workspace = await scaffold.ctx.workspaceRegistry.create(scaffold.workspaceCwd)
    const fixture = fileURLToPath(new URL('../../../snapshots/web/seeded-history/session.v3.jsonl', import.meta.url))
    const id = await seedSession(scaffold, await readFile(fixture, 'utf8'), 'sidebar-islands')
    await workspace.attachSession(id)
    await scaffold.ctx.sessionController.rename({ sessionId: id, title: '第六周教案' })
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'zh-CN' })
    page.setDefaultTimeout(10000)
    await page.addInitScript(() => { localStorage.setItem('dsh.locale', 'zh') })
    await page.goto(scaffold.authenticatedUrl, { waitUntil: 'domcontentloaded' })
    const sidebar = page.locator('[data-sidebar-islands]')
    await sidebar.waitFor({ timeout: 30000 })
    const commands = sidebar.locator('[data-new-action][data-schedule-action]')
    const fragments = commands.getByRole('button')
    await fragments.first().click({ trial: true })
    expect(await fragments.count()).toBe(3)
    for (const fragment of await fragments.all()) {
      const surface = await fragment.evaluate((button) => {
        const bounds = button.getBoundingClientRect()
        return { height: bounds.height, shape: getComputedStyle(button).clipPath,
          hittable: button.contains(document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)) }
      })
      expect(surface.height).toBeGreaterThan(32)
      expect(surface.shape).toContain('polygon')
      expect(surface.hittable).toBe(true)
    }
    await commands.getByRole('button', { name: '搜索会话' }).click()
    const input = sidebar.getByPlaceholder('搜索会话名称')
    await input.fill('第六周教案')
    await sidebar.getByRole('treeitem').filter({ hasText: '第六周教案' }).first().click()
    await commands.getByRole('button', { name: '定时任务', exact: true }).click()
    await page.getByTestId('task-manager-page').waitFor()
    expect(await commands.getByRole('button', { name: '定时任务' }).getAttribute('aria-current')).toBe('page')
    await commands.getByRole('button', { name: '新建会话' }).click()
    await sidebar.locator('[data-panel-more]').click()
    await page.getByRole('menuitem').first().waitFor()
    await page.keyboard.press('Escape')
    await sidebar.getByRole('button', { name: '设置', exact: true }).click()
    await page.getByRole('dialog').waitFor()
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 390, height: 750 })
    await page.locator('[data-sidebar-opener]').click()
    await sidebar.getByRole('button', { name: '搜索会话' }).click()
    await input.waitFor()
    expect(await input.evaluate(element => element === document.activeElement)).toBe(true)
  } finally {
    await browser.close()
    await scaffold.close()
  }
}, 240000)
