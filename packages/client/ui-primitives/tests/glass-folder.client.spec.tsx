// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { GlassFolder } from '../src/client/GlassFolder.tsx'

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset.inputModality
  vi.restoreAllMocks()
})

function folderOf(container: HTMLElement): HTMLElement {
  const folder = container.querySelector<HTMLElement>('[data-glass-folder]')
  if (folder === null) throw new Error('no folder rendered')
  return folder
}

function sheetOf(container: HTMLElement): HTMLElement {
  const sheet = container.querySelector<HTMLElement>('[data-sheet]')
  if (sheet === null) throw new Error('no sheet rendered')
  return sheet
}

/** Dispatch a pointer event as a MouseEvent carrying `pointerType`, which jsdom's event set lacks. */
function pointer(target: Element, type: 'pointerover' | 'pointerout' | 'pointermove', init: { pointerType?: string; clientX?: number; clientY?: number } = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX: init.clientX ?? 0, clientY: init.clientY ?? 0 })
  Object.assign(event, { pointerType: init.pointerType ?? 'mouse' })
  act(() => { target.dispatchEvent(event) })
}

function transitionEnd(target: Element, propertyName: string) {
  const event = new Event('transitionend', { bubbles: true })
  Object.assign(event, { propertyName })
  act(() => { target.dispatchEvent(event) })
}

const isOpen = (folder: HTMLElement) => folder.hasAttribute('data-open')
const isLaunched = (folder: HTMLElement) => folder.hasAttribute('data-launched')

it('draws three plain sheets without faces, pads one face to two, keeps at most three, and hides them all', () => {
  const none = render(<GlassFolder><button type="button">Open</button></GlassFolder>)
  expect(none.container.querySelectorAll('[data-sheet]')).toHaveLength(3)
  expect(sheetOf(none.container).closest('[aria-hidden="true"]')).not.toBeNull()
  none.unmount()
  const one = render(<GlassFolder sheets={[<i key="face" data-testid="face" />]}>x</GlassFolder>)
  expect(one.container.querySelectorAll('[data-sheet]')).toHaveLength(2)
  expect(one.getAllByTestId('face')).toHaveLength(1)
  one.unmount()
  const many = render(<GlassFolder sheets={['a', 'b', 'c', 'd']}>x</GlassFolder>)
  expect(many.container.querySelectorAll('[data-sheet]')).toHaveLength(3)
  expect(many.container.textContent).toBe('abcx')
})

it('marks the variant, defaults to a tab, and forwards the caller class', () => {
  const tab = render(<GlassFolder>x</GlassFolder>)
  expect(folderOf(tab.container).dataset.glassFolder).toBe('tab')
  tab.unmount()
  const card = render(<GlassFolder variant="card" className="mine">x</GlassFolder>)
  expect(folderOf(card.container).dataset.glassFolder).toBe('card')
  expect(folderOf(card.container).classList.contains('mine')).toBe(true)
})

it('opens under a hovering pointer, ignores touch, and closes when the pointer leaves', () => {
  const { container } = render(<GlassFolder>x</GlassFolder>)
  const folder = folderOf(container)
  pointer(folder, 'pointerover', { pointerType: 'touch' })
  expect(isOpen(folder)).toBe(false)
  pointer(folder, 'pointerout', { pointerType: 'touch' })
  pointer(folder, 'pointerover')
  expect(isOpen(folder)).toBe(true)
  pointer(folder, 'pointerout')
  expect(isOpen(folder)).toBe(false)
})

it('tilts toward the pointer within the folder bounds, ignores touch movement, and levels on leave', () => {
  const { container } = render(<GlassFolder>x</GlassFolder>)
  const folder = folderOf(container)
  const px = () => folder.style.getPropertyValue('--dsh-folder-px')
  const py = () => folder.style.getPropertyValue('--dsh-folder-py')
  pointer(folder, 'pointermove', { clientX: 50, clientY: 50 })
  expect([px(), py()]).toEqual(['0.000', '0.000'])
  vi.spyOn(folder, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect)
  pointer(folder, 'pointermove', { clientX: 150, clientY: 400 })
  expect([px(), py()]).toEqual(['0.500', '1.000'])
  pointer(folder, 'pointermove', { clientX: 0, clientY: 0, pointerType: 'touch' })
  expect(px()).toBe('0.500')
  pointer(folder, 'pointerout')
  expect([px(), py()]).toEqual(['0.000', '0.000'])
})

it('opens on keyboard focus but not pointer focus, and Escape closes it until focus leaves the folder', () => {
  const { container, getAllByRole } = render(<>
    <GlassFolder><button type="button">First</button><button type="button">Second</button></GlassFolder>
    <button type="button">Outside</button>
  </>)
  const folder = folderOf(container)
  const [first, second, outside] = getAllByRole('button')
  if (first === undefined || second === undefined || outside === undefined) throw new Error('missing buttons')
  document.documentElement.dataset.inputModality = 'pointer'
  act(() => { first.focus() })
  expect(isOpen(folder)).toBe(false)
  act(() => { outside.focus() })
  delete document.documentElement.dataset.inputModality
  act(() => { first.focus() })
  expect(isOpen(folder)).toBe(true)
  act(() => { first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })) })
  expect(isOpen(folder)).toBe(true)
  act(() => { first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
  expect(isOpen(folder)).toBe(false)
  act(() => { second.focus() })
  expect(isOpen(folder)).toBe(false)
  act(() => { outside.focus() })
  act(() => { first.focus() })
  expect(isOpen(folder)).toBe(true)
})

it('launches on a click of a wrapped button, still runs its handler, and settles when the sheets finish fading', () => {
  const onClick = vi.fn()
  const { container, getByRole, getByTestId } = render(<GlassFolder>
    <span data-testid="label">Title</span>
    <button type="button" onClick={onClick}>Go</button>
  </GlassFolder>)
  const folder = folderOf(container)
  act(() => { getByTestId('label').click() })
  expect(folder.firstElementChild?.contains(getByRole('button'))).toBe(false)
  expect(isLaunched(folder)).toBe(false)
  act(() => { getByRole('button').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
  act(() => { getByRole('button').click() })
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(isLaunched(folder)).toBe(true)
  transitionEnd(sheetOf(container), 'transform')
  expect(isLaunched(folder)).toBe(true)
  transitionEnd(sheetOf(container), 'opacity')
  expect(isLaunched(folder)).toBe(false)
  act(() => { getByRole('button').click() })
  pointer(folder, 'pointerout')
  expect(isLaunched(folder)).toBe(false)
})

it('ignores a click whose target is not an element', () => {
  const { container } = render(<GlassFolder>text only</GlassFolder>)
  const folder = folderOf(container)
  // Sheets, blur steps and the sheen hold no text, so the first text node is the front-plate content.
  const text = document.createTreeWalker(folder, NodeFilter.SHOW_TEXT).nextNode()
  if (!(text instanceof Text)) throw new Error('no text node')
  act(() => { text.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
  expect(isLaunched(folder)).toBe(false)
})
