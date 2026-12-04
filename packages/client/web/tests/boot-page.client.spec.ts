// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { BootPage } from '../src/boot-page.ts'

it('stays silent until startup fails and removes the error on disposal', () => {
  const container = document.createElement('div')
  const page = new BootPage(container)
  expect(container.textContent).toBe('')
  expect(container.querySelector('[data-dsh-boot-spinner]')).toBeNull()
  page.fail()
  expect(container.querySelector('[role=alert]')?.textContent).toContain('请刷新页面重试')
  page.dispose()
  expect(container.childNodes).toHaveLength(0)
})
