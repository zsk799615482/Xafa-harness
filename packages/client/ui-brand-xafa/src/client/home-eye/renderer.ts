/**
 * Home eye renderer. Shading runs on the CPU each frame, so WebGL and the Canvas 2D fallback draw identical facets.
 * The light and gaze follow the pointer across the window and orbit slowly while it rests; reduced motion paints
 * the resting pose once. The loop pauses while the canvas is off screen or the document is hidden, the backing store
 * is capped at two device pixels per CSS pixel, and the renderer reports its backend on `data-eye-renderer`.
 */
import { EYE_ARTWORK, type EyeArtwork } from './artwork.ts'
import { REST_POSE, writeFrame, type EyePose } from './frame.ts'
import { buildEyeMesh, valueAt } from './geometry.ts'

/** Backend drawing the eye; `none` leaves the canvas blank. */
export type EyeBackendKind = 'webgl' | 'canvas' | 'none'

/** Live eye on one canvas. */
export interface EyeHandle {
  /** Backend in use. */
  readonly backend: EyeBackendKind
  /** Repaint with the current color scheme, for theme switches. */
  redraw(): void
  /** Stop the loop, release listeners and GPU resources, and clear the backend marker. */
  dispose(): void
}

interface Backend {
  readonly kind: 'webgl' | 'canvas'
  draw(positions: Float32Array, colors: Float32Array, vertices: number, width: number, height: number): void
  restore(): void
  dispose(): void
}

const VERTEX_SHADER = `attribute vec2 a_position;
attribute vec4 a_color;
uniform vec2 u_scale;
varying vec4 v_color;
void main() {
  v_color = a_color;
  gl_Position = vec4(a_position * u_scale, 0.0, 1.0);
}`

const FRAGMENT_SHADER = `precision mediump float;
varying vec4 v_color;
void main() {
  gl_FragColor = vec4(v_color.rgb * v_color.a, v_color.a);
}`

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | undefined {
  const shader = gl.createShader(type)
  if (shader === null) return undefined
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) === true) return shader
  gl.deleteShader(shader)
  return undefined
}

/**
 * WebGL backend; `undefined` when the context or program is unavailable.
 * @param canvas - target canvas.
 * @param extent - half eye width as a fraction of the canvas width.
 * @returns the backend, or `undefined`.
 */
function createWebgl(canvas: HTMLCanvasElement, extent: number): Backend | undefined {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (gl === null) return undefined
  interface Program {
    program: WebGLProgram
    position: WebGLBuffer
    color: WebGLBuffer
    scale: WebGLUniformLocation | null
    aPosition: number
    aColor: number
  }
  let state: Program | undefined
  const setup = (): void => {
    state = undefined
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (vertex === undefined || fragment === undefined) {
      if (vertex !== undefined) gl.deleteShader(vertex)
      if (fragment !== undefined) gl.deleteShader(fragment)
      return
    }
    const program = gl.createProgram()
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
      gl.deleteProgram(program)
      return
    }
    const position = gl.createBuffer()
    const color = gl.createBuffer()
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    state = {
      program,
      position,
      color,
      scale: gl.getUniformLocation(program, 'u_scale'),
      aPosition: gl.getAttribLocation(program, 'a_position'),
      aColor: gl.getAttribLocation(program, 'a_color'),
    }
  }
  setup()
  if (state === undefined) return undefined
  return {
    kind: 'webgl',
    draw(positions, colors, vertices, width, height) {
      if (state === undefined || gl.isContextLost()) return
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(state.program)
      gl.bindBuffer(gl.ARRAY_BUFFER, state.position)
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(state.aPosition)
      gl.vertexAttribPointer(state.aPosition, 2, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, state.color)
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(state.aColor)
      gl.vertexAttribPointer(state.aColor, 4, gl.FLOAT, false, 0, 0)
      // Mesh x in [-1, 1] spans `extent` of the width on each side; y keeps the same pixel scale.
      gl.uniform2f(state.scale, extent * 2, (extent * 2 * width) / height)
      gl.drawArrays(gl.TRIANGLES, 0, vertices)
    },
    restore: setup,
    dispose() {
      if (state !== undefined && !gl.isContextLost()) {
        gl.deleteBuffer(state.position)
        gl.deleteBuffer(state.color)
        gl.deleteProgram(state.program)
      }
      state = undefined
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

/**
 * Canvas 2D backend; `undefined` when the canvas already holds another context or has none.
 * @param canvas - target canvas.
 * @param extent - half eye width as a fraction of the canvas width.
 * @returns the backend, or `undefined`.
 */
function createCanvas(canvas: HTMLCanvasElement, extent: number): Backend | undefined {
  const context = canvas.getContext('2d')
  if (context === null) return undefined
  return {
    kind: 'canvas',
    draw(positions, colors, vertices, width, height) {
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, width, height)
      const scale = width * extent
      const x = (vertex: number): number => width / 2 + valueAt(positions, vertex * 2) * scale
      const y = (vertex: number): number => height / 2 - valueAt(positions, vertex * 2 + 1) * scale
      for (let vertex = 0; vertex < vertices; vertex += 3) {
        context.beginPath()
        context.moveTo(x(vertex), y(vertex))
        context.lineTo(x(vertex + 1), y(vertex + 1))
        context.lineTo(x(vertex + 2), y(vertex + 2))
        context.closePath()
        const channel = (offset: number): number => Math.round(valueAt(colors, vertex * 4 + offset) * 255)
        context.fillStyle = `rgba(${channel(0)}, ${channel(1)}, ${channel(2)}, ${valueAt(colors, vertex * 4 + 3)})`
        context.fill()
      }
    },
    restore() {},
    dispose() {},
  }
}

const clamp = (value: number, limit: number): number => Math.min(limit, Math.max(-limit, value))

/**
 * Attach the eye to a canvas and start it.
 * @param canvas - target canvas, sized by CSS.
 * @param artwork - eye artwork; the shipped one by default.
 * @returns the live handle.
 */
export function attachEye(canvas: HTMLCanvasElement, artwork: EyeArtwork = EYE_ARTWORK): EyeHandle {
  const backend = createWebgl(canvas, artwork.extent) ?? createCanvas(canvas, artwork.extent)
  if (backend === undefined) {
    canvas.dataset.eyeRenderer = 'none'
    return { backend: 'none', redraw() {}, dispose() { delete canvas.dataset.eyeRenderer } }
  }
  canvas.dataset.eyeRenderer = backend.kind
  const mesh = buildEyeMesh(artwork.shape)
  const vertices = mesh.triangles.length
  const positions = new Float32Array(vertices * 2)
  const colors = new Float32Array(vertices * 4)
  const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined
  const pose: EyePose = { ...REST_POSE }
  const target: EyePose = { ...REST_POSE }
  const started = performance.now()
  let frame = 0
  let visible = true
  let pointer = false
  let lost = false

  const paint = (): void => {
    if (lost) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const dark = document.body.hasAttribute('data-ds-dark-theme')
    writeFrame(mesh, pose, artwork, dark ? artwork.dark : artwork.light, positions, colors)
    backend.draw(positions, colors, vertices, width, height)
  }
  const animating = (): boolean => reduced?.matches !== true && visible && !document.hidden && !lost
  const stop = (): void => {
    if (frame !== 0) cancelAnimationFrame(frame)
    frame = 0
  }
  const tick = (now: number): void => {
    frame = 0
    if (!pointer) {
      const phase = ((now - started) / artwork.idlePeriodMs) * 2 * Math.PI
      target.lightX = Math.cos(phase) * 0.7
      target.lightY = 0.45 + Math.sin(phase) * 0.35
      target.gazeX = Math.cos(phase) * 0.3
      target.gazeY = Math.sin(phase * 2) * 0.15
    }
    for (const key of ['gazeX', 'gazeY', 'lightX', 'lightY'] as const) pose[key] += (target[key] - pose[key]) * artwork.ease
    paint()
    schedule()
  }
  const schedule = (): void => {
    if (frame === 0 && animating()) frame = requestAnimationFrame(tick)
  }
  const settle = (): void => {
    stop()
    if (animating()) {
      schedule()
    } else if (reduced?.matches === true) {
      Object.assign(pose, REST_POSE)
      pointer = false
      paint()
    }
  }
  const onPointerMove = (event: PointerEvent): void => {
    if (reduced?.matches === true) return
    const rect = canvas.getBoundingClientRect()
    const x = clamp((event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2), 1)
    const y = clamp(-(event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2), 1)
    pointer = true
    target.gazeX = x
    target.gazeY = y
    target.lightX = x * 1.2
    target.lightY = y * 1.2
    schedule()
  }
  const onPointerLeave = (): void => { pointer = false }
  const onContextLost = (event: Event): void => {
    // Default prevention asks the browser to restore the context later.
    event.preventDefault()
    lost = true
    stop()
  }
  const onContextRestored = (): void => {
    lost = false
    backend.restore()
    paint()
    settle()
  }
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!animating()) paint() }) : undefined
  const intersection = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => {
      visible = entries.some(entry => entry.isIntersecting)
      settle()
    })
    : undefined

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerLeave)
  document.addEventListener('visibilitychange', settle)
  reduced?.addEventListener('change', settle)
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  resize?.observe(canvas)
  intersection?.observe(canvas)
  paint()
  settle()

  return {
    backend: backend.kind,
    redraw: paint,
    dispose() {
      stop()
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', settle)
      reduced?.removeEventListener('change', settle)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      resize?.disconnect()
      intersection?.disconnect()
      backend.dispose()
      delete canvas.dataset.eyeRenderer
    },
  }
}
