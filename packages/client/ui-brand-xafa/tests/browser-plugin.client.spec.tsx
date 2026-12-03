// @vitest-environment jsdom
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { apply, inject } from '../src/client/index.ts'
import { NS } from '../src/client/locales.ts'
import { apply as hostApply } from '../src/index.ts'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const HOLES = [
  'sidebar.brand.mark',
  'sidebar.brand.name',
  'conversation.hero.brand.mark',
  'conversation.hero.brand.title',
] as const

async function bench(declare = true) {
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  const namespaces = new Map<string, unknown>()
  ctx.provide('locale', {
    register(namespace: string, tables: unknown) {
      namespaces.set(namespace, tables)
      return () => { namespaces.delete(namespace) }
    },
  } as never)
  const slots = ctx.get('slots') as SlotRegistry
  const declareHoles = () => slots.register({
    name: 'root',
    children: {
      ...Object.fromEntries(HOLES.map(name => [name, { kind: 'single', scope: 'root' }])),
      'conversation.hero.frame': { kind: 'hoc', scope: 'root' },
    },
  } as never, () => null)
  const disposeHoles = declare ? declareHoles() : undefined
  return { ctx, slots, namespaces, declareHoles, disposeHoles }
}

describe('XAFA browser-brand plugin', () => {
  it('keeps the host Loader entry inert', () => {
    expect(hostApply).not.toThrow()
  })

  it('requires only the slot registry and locale service', () => {
    expect(inject).toEqual(['slots', 'locale'])
  })

  it('fills every brand seat whatever the build profile', async () => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'local')
    const subject = await bench()
    const fiber = subject.ctx.plugin({ inject: [...inject], apply })
    try {
      await fiber.await()
      for (const hole of HOLES) expect(subject.slots.entries(hole)).toHaveLength(1)
    } finally {
      await fiber.dispose()
    }
  })

  it('fills declarations before or after apply and removes every occupant and its copy on teardown', async () => {
    const before = await bench()
    const fiber = before.ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(1)
    expect([...before.namespaces.keys()]).toEqual([NS])

    before.disposeHoles?.()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(0)
    before.declareHoles()
    await Promise.resolve()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(1)

    await fiber.dispose()
    for (const hole of HOLES) expect(before.slots.entries(hole)).toHaveLength(0)
    expect(before.namespaces.size).toBe(0)

    const after = await bench(false)
    const late = after.ctx.plugin({ inject: [...inject], apply })
    try {
      await late.await()
      for (const hole of HOLES) expect(after.slots.entries(hole)).toHaveLength(0)
      after.declareHoles()
      await Promise.resolve()
      for (const hole of HOLES) expect(after.slots.entries(hole)).toHaveLength(1)
    } finally {
      await late.dispose()
    }
  })

  it('leaves the home unframed and localizes the product heading and sidebar logo', async () => {
    const subject = await bench()
    const fiber = subject.ctx.plugin({ inject: [...inject], apply })
    try {
      await fiber.await()
      expect(subject.slots.entries('conversation.hero.frame')).toHaveLength(0)
      expect(subject.slots.entries('conversation.hero.brand.title')[0]?.locale).toBe('common')
      expect(subject.slots.entries('sidebar.brand.mark')[0]?.locale).toBe(NS)
    } finally {
      await fiber.dispose()
    }
  })
})
