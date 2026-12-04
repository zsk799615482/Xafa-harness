// @vitest-environment jsdom
/** Launch gate phases: splash, sign-in card states, exit, and the stored-session shortcuts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { zh as commonZh } from '@deepseek-ai/dsh-client-locale/src/locales/zh.ts'
import { LaunchGate } from '../src/client/LaunchGate.tsx'
import type { LaunchGateProps } from '../src/client/LaunchGate.tsx'
import { DEMO_CREDENTIALS, writeSession } from '../src/client/demo-auth.ts'
import { zh } from '../src/client/launch-locales.ts'

const NOW = 1_700_000_000_000
const HOUR = 60 * 60 * 1000
const lookup: Record<string, string> = { ...commonZh, ...zh }
const t: LaunchGateProps['t'] = (key: string) => lookup[key] ?? key
const props = { t } as LaunchGateProps
const root = document.documentElement

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ now: NOW })
  // jsdom has no Canvas 2D: the field stands down and the gate keeps its flat ground.
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

function advance(ms: number): void {
  act(() => { vi.advanceTimersByTime(ms) })
}

async function settleSignIn(): Promise<void> {
  await act(async () => { await vi.advanceTimersByTimeAsync(720) })
}

function submit(): void {
  fireEvent.click(screen.getByRole('button', { name: zh.submit }))
}

describe('LaunchGate', () => {
  it('runs the splash, then the card, then exits and clears the launch attributes', async () => {
    const { container } = render(<LaunchGate {...props} />)
    const mark = container.querySelector('img')
    const canvas = container.querySelector('canvas')
    expect(screen.getByRole('status').textContent).toContain(zh.splash)
    expect(root.dataset.xafaLaunch).toBe('splash')

    advance(1200)
    expect(screen.getByRole('status').textContent).toBe(zh.loaded)
    advance(699)
    expect(screen.getByRole('status').textContent).toBe(zh.loaded)
    expect(screen.queryByRole('form')).toBeNull()
    advance(1)
    expect(container.querySelector('[data-phase="handoff"]')).not.toBeNull()
    expect(container.querySelector('form')?.hasAttribute('inert')).toBe(true)
    advance(600)
    expect(container.querySelector('img')).toBe(mark)
    expect(container.querySelector('canvas')).toBe(canvas)
    expect(screen.getByLabelText(zh.account)).toBe(document.activeElement)
    expect(screen.getByRole('heading', { level: 1, name: commonZh['brand.xafaFullName'] })).toBeTruthy()
    expect(screen.getByRole('form', { name: zh.title })).toBeTruthy()
    expect(container.querySelector('form footer')?.textContent).toBe(`${zh.version} V0.1.2`)
    expect(root.dataset.xafaLaunch).toBe('login')

    submit()
    expect(screen.getByRole('alert').textContent).toBe(zh.emptyAccount)

    fireEvent.change(screen.getByLabelText(zh.account), { target: { value: ` ${DEMO_CREDENTIALS.account} ` } })
    expect(screen.queryByRole('alert')).toBeNull()
    submit()
    expect(screen.getByRole('alert').textContent).toBe(zh.emptyPassword)

    fireEvent.change(screen.getByLabelText(zh.password), { target: { value: 'wrong' } })
    expect(screen.queryByRole('alert')).toBeNull()
    submit()
    expect(screen.getByRole('button', { name: zh.submitting })).toBeTruthy()
    await settleSignIn()
    expect(screen.getByRole('alert').textContent).toBe(zh.invalid)

    fireEvent.change(screen.getByLabelText(zh.password), { target: { value: DEMO_CREDENTIALS.password } })
    submit()
    await settleSignIn()
    expect(localStorage.getItem('xafa.session')).toBe(`${DEMO_CREDENTIALS.account}.${(NOW + 1200 + 700 + 600 + 720 + 720).toString(36)}`)
    expect(root.dataset.xafaLaunch).toBe('exit')
    expect(root.dataset.xafaEnter).toBe('')

    advance(640)
    expect(container.innerHTML).toBe('')
    expect(root.dataset.xafaLaunch).toBeUndefined()
    expect(root.dataset.xafaEnter).toBe('')

    advance(1200)
    expect(root.dataset.xafaEnter).toBeUndefined()
  })

  it('shows the locked and unavailable states from the reserved accounts', async () => {
    render(<LaunchGate {...props} />)
    advance(1200)
    advance(700)
    advance(600)
    fireEvent.change(screen.getByLabelText(zh.password), { target: { value: 'any' } })
    for (const [account, message] of [['xafaflocked', zh.locked], ['xafaoffline', zh.unavailable]] as const) {
      fireEvent.change(screen.getByLabelText(zh.account), { target: { value: account } })
      submit()
      await settleSignIn()
      expect(screen.getByRole('alert').textContent).toBe(message)
    }
  })

  it('skips the gate for a live stored session', () => {
    writeSession(`xafa.${(NOW - HOUR).toString(36)}`)
    const { container } = render(<LaunchGate {...props} />)
    expect(container.innerHTML).toBe('')
    expect(root.dataset.xafaLaunch).toBeUndefined()
  })

  it('opens the card with the expiry line for an expired session', () => {
    writeSession(`xafa.${(NOW - 13 * HOUR).toString(36)}`)
    render(<LaunchGate {...props} />)
    expect(root.dataset.xafaLaunch).toBe('login')
    expect(screen.getByText(zh.expired)).toBeTruthy()
  })

  it('toggles one help panel at a time', () => {
    render(<LaunchGate {...props} />)
    advance(1200)
    advance(700)
    advance(600)
    const forgot = screen.getByRole('button', { name: zh.forgot })
    const firstUse = screen.getByRole('button', { name: zh.firstUse })
    fireEvent.click(forgot)
    expect(forgot.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText(zh.forgotBody)).toBeTruthy()
    fireEvent.click(firstUse)
    expect(forgot.getAttribute('aria-expanded')).toBe('false')
    expect(screen.getByText(zh.firstUseBody)).toBeTruthy()
    fireEvent.click(firstUse)
    expect(screen.queryByText(zh.firstUseBody)).toBeNull()
  })

  it('removes the launch attributes when unmounted mid-launch', () => {
    const { unmount } = render(<LaunchGate {...props} />)
    expect(root.dataset.xafaLaunch).toBe('splash')
    unmount()
    expect(root.dataset.xafaLaunch).toBeUndefined()
  })
})
