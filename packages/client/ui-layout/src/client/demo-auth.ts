/**
 * Sign-in behind the launch gate (design spec 9.5, Q18). The academy has not
 * published its identity protocol yet, so this module holds the demo provider:
 * one configured account checked locally, plus two reserved accounts that
 * reproduce the locked and unavailable card states. Swapping in the real
 * service replaces {@link demoAuth} only — the card renders the result, never
 * the protocol.
 */

/** Why a sign-in did not admit the user; each reason is one card state. */
export type SignInFailure = 'invalid' | 'locked' | 'unavailable'

/** Outcome of one sign-in attempt. */
export type SignInResult =
  | { readonly ok: true; readonly token: string }
  | { readonly ok: false; readonly reason: SignInFailure }

/** The authentication face the login card consumes. */
export interface LaunchAuth {
  /**
   * Authenticate one account.
   * @param account - student or staff number as typed.
   * @param password - password as typed.
   * @returns the stored token, or the reason the attempt was refused.
   */
  signIn(account: string, password: string): Promise<SignInResult>
}

/** Demo credentials, shown on the card so nobody mistakes them for the real system. */
export const DEMO_CREDENTIALS = { account: 'xafa', password: 'xafa2026' } as const

/** Account that reproduces the locked state. */
const LOCKED_ACCOUNT = 'xafaflocked'

/** Account that reproduces the unavailable service state. */
const OFFLINE_ACCOUNT = 'xafaoffline'

/** Round-trip delay of one attempt; the card shows its verifying state meanwhile. */
const ATTEMPT_DELAY_MS = 720

/** Storage key of the admitted session token. */
const SESSION_KEY = 'xafa.session'

/** How long an admitted session stays valid before the card asks again. */
const SESSION_TTL_MS = 12 * 60 * 60 * 1000

/** The demo provider: local comparison behind a network-sized delay. */
export const demoAuth: LaunchAuth = {
  async signIn(account: string, password: string): Promise<SignInResult> {
    await new Promise(resolve => setTimeout(resolve, ATTEMPT_DELAY_MS))
    if (account === OFFLINE_ACCOUNT) return { ok: false, reason: 'unavailable' }
    if (account === LOCKED_ACCOUNT) return { ok: false, reason: 'locked' }
    if (account === DEMO_CREDENTIALS.account && password === DEMO_CREDENTIALS.password) {
      return { ok: true, token: `${account}.${Date.now().toString(36)}` }
    }
    return { ok: false, reason: 'invalid' }
  },
}

/**
 * Read the stored token, if any.
 * @returns the token from a previous admitted session, else `null`.
 */
export function readSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    // Storage is unavailable in a locked-down embed; the gate then always asks.
    return null
  }
}

/**
 * Persist the token of an admitted session so the next launch skips the gate.
 * @param token - token returned by {@link LaunchAuth.signIn}.
 */
export function writeSession(token: string): void {
  try {
    localStorage.setItem(SESSION_KEY, token)
  } catch {
    // Same reason as readSession: the session simply lasts until the process ends.
  }
}

/** What the stored token means to the gate on this launch. */
export type SessionState =
  /** No token: the splash runs, then the card. */
  | 'none'
  /** A token inside its lifetime: the gate unmounts before painting. */
  | 'active'
  /** A token past its lifetime: the card opens with the expiry line. */
  | 'expired'

/**
 * Classify the stored token for the launch gate.
 * @returns `active` inside the lifetime, `expired` after it, `none` without one.
 */
export function readSessionState(): SessionState {
  const token = readSession()
  if (token === null || token === '') return 'none'
  const issued = Number.parseInt(token.slice(token.lastIndexOf('.') + 1), 36)
  if (!Number.isFinite(issued)) return 'expired'
  return Date.now() - issued < SESSION_TTL_MS ? 'active' : 'expired'
}
