// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import type { ComponentProps } from 'react'
import type AeroShards from '@xafa/react-bits-backgrounds/shards'
import { afterEach, expect, it, vi } from 'vitest'
import { Backdrop } from '../src/client/Backdrop.tsx'

const { scene } = vi.hoisted(() => ({ scene: vi.fn((_props: ComponentProps<typeof AeroShards>) => null) }))
vi.mock('@xafa/react-bits-backgrounds/shards', () => ({ default: scene }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  scene.mockClear()
})

it.each([false, true])('renders the pointer-independent glacier field, reduced motion: %s', (reduced) => {
  vi.stubGlobal('navigator', { gpu: {} })
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduced && query.includes('reduced-motion'), addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  const status = vi.fn()
  render(<Backdrop onStatus={status} />)
  const props = scene.mock.lastCall![0]
  expect(props).toMatchObject({ placement: 'right', framing: 'down-left', material: 'glass', paused: reduced, mouseInteraction: false, pulseOnClick: false, holdToGather: false, parallax: 0 })
  expect(props).toMatchObject({
    count: 3100, shardSize: 0.5, spread: 1.2, speed: 0.8, billow: 2, depthOfField: 0.78, glow: 0.21, grain: 0.1,
  })
  expect(status).toHaveBeenLastCalledWith('fallback')
  act(props.onReady)
  expect(status).toHaveBeenLastCalledWith('live')
  act(() => props.onError(new Error('GPU unavailable')))
  expect(status).toHaveBeenLastCalledWith('fallback')
})

it('keeps the static field when WebGPU is unavailable', () => {
  vi.stubGlobal('navigator', {})
  const status = vi.fn()
  render(<Backdrop onStatus={status} />)
  expect(scene).not.toHaveBeenCalled()
  expect(status).toHaveBeenLastCalledWith('fallback')
})
