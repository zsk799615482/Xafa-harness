// @vitest-environment jsdom
/** Demo sign-in outcomes and the stored-session classification the launch gate reads. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEMO_CREDENTIALS, demoAuth, readSession, readSessionState, writeSession } from '../src/client/demo-auth.ts'

const NOW = 1_700_000_000_000
const HOUR = 60 * 60 * 1000

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('demoAuth.signIn', () => {
  it('admits the demo account with a token stamped when the attempt resolves', async () => {
    vi.useFakeTimers({ now: NOW })
    const attempt = demoAuth.signIn(DEMO_CREDENTIALS.account, DEMO_CREDENTIALS.password)
    await vi.advanceTimersByTimeAsync(720)
    await expect(attempt).resolves.toEqual({ ok: true, token: `${DEMO_CREDENTIALS.account}.${(NOW + 720).toString(36)}` })
  })

  it.each([
    ['xafaoffline', DEMO_CREDENTIALS.password, 'unavailable'],
    ['xafaflocked', DEMO_CREDENTIALS.password, 'locked'],
    [DEMO_CREDENTIALS.account, `${DEMO_CREDENTIALS.password}-wrong`, 'invalid'],
    ['someone-else', DEMO_CREDENTIALS.password, 'invalid'],
  ])('refuses %s with %s as %s', async (account, secret, reason) => {
    vi.useFakeTimers()
    const attempt = demoAuth.signIn(account, secret)
    await vi.advanceTimersByTimeAsync(720)
    await expect(attempt).resolves.toEqual({ ok: false, reason })
  })
})

describe('stored session', () => {
  it('round-trips the token through storage', () => {
    expect(readSession()).toBeNull()
    writeSession('xafa.abc')
    expect(readSession()).toBe('xafa.abc')
  })

  it('classifies no token, an empty token, a live token, an expired token, and an unreadable stamp', () => {
    vi.useFakeTimers({ now: NOW })
    expect(readSessionState()).toBe('none')
    writeSession('')
    expect(readSessionState()).toBe('none')
    writeSession(`xafa.${(NOW - 11 * HOUR).toString(36)}`)
    expect(readSessionState()).toBe('active')
    writeSession(`xafa.${(NOW - 12 * HOUR).toString(36)}`)
    expect(readSessionState()).toBe('expired')
    writeSession('xafa.!!')
    expect(readSessionState()).toBe('expired')
  })

  it('treats unavailable storage as no session and drops writes', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
    expect(() => { writeSession('xafa.abc') }).not.toThrow()
    expect(readSession()).toBeNull()
    expect(readSessionState()).toBe('none')
  })
})
