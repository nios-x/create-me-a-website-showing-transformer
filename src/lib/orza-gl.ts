"use client"

import { useEffect, useMemo, useRef, useState, type RefObject } from "react"

import { isPaused, usePrefersReducedMotion } from "./orza-motion"

/**
 * A tiny WebGL runner for orza's shader components: one full-screen triangle,
 * one fragment shader, no dependencies.
 *
 * Every shader gets these uniforms:
 *   u_time        seconds since start, scaled by `speed` (frozen under reduced motion)
 *   u_resolution  canvas size in device pixels
 *   u_pointer     pointer position, 0–1 across the canvas, y up, eased
 *   u_hover       0–1, eased towards 1 while the pointer is over the element
 *   u_sail        orza's orange, the sail token, as RGB
 *   u_ink         the primary token as RGB
 *   u_dark        1 in the dark theme, else 0
 *   u_colors      the `colors` option as RGB, with u_colorCount
 *   u_texture     the `texture` option's picture, the size of the canvas
 *   u_textureAge  seconds since that picture last changed, to bring it in
 * and two helpers: palette(x) mixes through u_colors, grain(p) is film noise.
 *
 * It renders only while the canvas is on screen, the tab is visible and no
 * ancestor has data-orza-paused. When frames run long it lowers the canvas
 * resolution, so a slow GPU gets a softer picture rather than a stutter. With reduced motion it draws one still frame,
 * and draws it again when a prop, the size or the theme changes.
 */

/** Numbers, vectors of two to four, or a Float32Array for an array of vec4 (name it "u_thing[0]"). */
export type Uniforms = Record<string, number | readonly number[] | Float32Array>

const MAX_COLORS = 6

/** Frames slower than this (about 36 a second) on average mean the GPU is behind. */
const SLOW_FRAME_MS = 28
/** How many frames to average before judging, and the lowest share of full resolution. */
const SAMPLE_FRAMES = 20
const MIN_QUALITY = 0.35

const vertex = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

const header = `
precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_hover;
uniform vec3 u_sail;
uniform vec3 u_ink;
uniform float u_dark;
uniform vec3 u_colors[${MAX_COLORS}];
uniform float u_colorCount;
uniform sampler2D u_texture;
uniform float u_textureAge;

// Mixes through u_colors as x goes from 0 to 1. WebGL1 cannot index uniforms
// with a variable, hence the constant loop.
vec3 palette(float x) {
  float n = max(u_colorCount - 1.0, 1.0);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < ${MAX_COLORS - 1}; i++) {
    if (float(i) < n) col = mix(col, u_colors[i + 1], smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}

// Even white noise at device pixels, for film grain (Dave Hoskins' hash12).
float grain(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z) - 0.5;
}
`

/**
 * A CSS colour as 0–1 RGB. Takes any CSS colour, a token name (`--orza-sail`) or
 * `var(--orza-sail)`. It paints one pixel and reads it back, so every colour
 * format the browser knows works, oklch() included.
 */
export function readColour(element: Element, value: string, probe: CanvasRenderingContext2D) {
  const token = value.match(/^(?:var\()?\s*(--[\w-]+)/)?.[1]
  const colour = token ? getComputedStyle(element).getPropertyValue(token).trim() : value
  probe.fillStyle = "#000000"
  probe.fillStyle = colour || "#000000"
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

export function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/*
 * Browsers allow about 16 live WebGL contexts, so an unmounted canvas gives
 * its context back. But a lost context never works again on the same canvas,
 * and React reuses the canvas when an effect re-runs (Strict Mode does this on
 * every mount in development). So the release waits a tick, and claiming the
 * canvas again cancels it.
 */
const releases = new WeakMap<HTMLCanvasElement, number>()

export function claimContext(canvas: HTMLCanvasElement) {
  window.clearTimeout(releases.get(canvas))
  releases.delete(canvas)
  return canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true })
}

export function releaseContext(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
  releases.set(
    canvas,
    window.setTimeout(() => {
      releases.delete(canvas)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    }, 0)
  )
}

export type ShaderTexture = {
  /** Names the picture. A new key draws it again and restarts u_textureAge. */
  key: string
  /** Draws the picture, in CSS pixels, on a clear canvas the size of the shader. Also runs after a resize. */
  draw: (context: CanvasRenderingContext2D) => void
}

type ShaderOptions = {
  /** Your own uniforms: an object, or a function called on every frame. */
  uniforms?: Uniforms | (() => Uniforms)
  /** Up to six colours for palette(): CSS colours or token names. Changes ease in. */
  colors?: readonly string[]
  /** Multiplies time. Changes ease in, so the picture never jumps. */
  speed?: number
  /** A picture for u_texture, drawn with the 2D canvas, such as text to print on a surface. */
  texture?: ShaderTexture
  /** Device pixel ratio cap. */
  maxPixelRatio?: number
  /** Total pixel cap, so a full-width canvas on a large screen stays cheap. */
  maxPixels?: number
  /** The element whose hover drives u_hover and u_pointer. Defaults to the canvas's parent. */
  hoverTarget?: RefObject<HTMLElement | null>
}

/**
 * Runs `fragment` on `canvasRef`. Returns true once WebGL is running, so the
 * component can hide its CSS fallback. Options may change on any render.
 */
export function useShader(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  fragment: string,
  { uniforms, colors, speed = 1, texture, maxPixelRatio = 1.5, maxPixels = 1_800_000, hoverTarget }: ShaderOptions = {}
) {
  const [running, setRunning] = useState(false)
  // Bumped when the browser hands back a context it had taken away.
  const [generation, setGeneration] = useState(0)
  const reduceMotion = usePrefersReducedMotion()
  const palette = colors?.join("|") ?? ""

  // The latest options, read by the running loop without restarting WebGL.
  const latest = useRef({ uniforms, palette, speed, texture })
  const repaint = useRef<(() => void) | null>(null)
  useEffect(() => {
    latest.current = { uniforms, palette, speed, texture }
    repaint.current?.()
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = claimContext(canvas)
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
    if (!gl || !probe) return

    const onLost = (event: Event) => {
      event.preventDefault() // Allows the browser to restore it.
      setRunning(false)
    }
    const onRestored = () => setGeneration((value) => value + 1)
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    const stopListening = () => {
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
    }
    if (gl.isContextLost()) return stopListening

    const vs = compile(gl, gl.VERTEX_SHADER, vertex)
    const fs = compile(gl, gl.FRAGMENT_SHADER, header + fragment)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return stopListening
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return stopListening
    gl.useProgram(program)

    // One triangle that covers the viewport.
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "a_position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const locations = new Map<string, WebGLUniformLocation | null>()
    const locate = (name: string) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
      return locations.get(name) ?? null
    }
    const set = (name: string, value: number | readonly number[] | Float32Array) => {
      const location = locate(name)
      if (!location) return
      if (typeof value === "number") gl.uniform1f(location, value)
      else if (value instanceof Float32Array) gl.uniform4fv(location, value)
      else if (value.length === 2) gl.uniform2f(location, value[0], value[1])
      else if (value.length === 3) gl.uniform3f(location, value[0], value[1], value[2])
      else if (value.length === 4) gl.uniform4f(location, value[0], value[1], value[2], value[3])
    }

    // Colours: read once, then again when the theme or the `colors` option
    // changes. A new palette of the same length mixes in over about a second,
    // like dye; a theme change, or reduced motion, sets it at once.
    let painted = ""
    let colourCount = 0
    let dyeing = false
    let dyeTo: number[] = []
    const dye = new Float32Array(MAX_COLORS * 3)
    const readPalette = (atOnce: boolean) => {
      painted = latest.current.palette
      if (!painted) return
      const list = painted.split("|").slice(0, MAX_COLORS)
      dyeTo = Array.from({ length: MAX_COLORS }, (_, i) => readColour(canvas, list[Math.min(i, list.length - 1)], probe)).flat()
      dyeing = !atOnce && list.length === colourCount
      colourCount = list.length
      set("u_colorCount", colourCount)
      if (!dyeing) {
        dye.set(dyeTo)
        gl.uniform3fv(locate("u_colors[0]"), dye)
      }
    }
    const mixDye = (amount: number) => {
      let furthest = 0
      dyeTo.forEach((value, i) => {
        dye[i] += (value - dye[i]) * amount
        furthest = Math.max(furthest, Math.abs(value - dye[i]))
      })
      if (furthest < 0.002) {
        dye.set(dyeTo)
        dyeing = false
      }
      gl.uniform3fv(locate("u_colors[0]"), dye)
    }
    const readTheme = () => {
      set("u_sail", readColour(canvas, "--orza-sail", probe))
      set("u_ink", readColour(canvas, "--orza-primary", probe))
      set("u_dark", canvas.closest(".dark") ? 1 : 0)
      readPalette(true)
    }
    readTheme()
    const themeObserver = new MutationObserver(() => {
      readTheme()
      if (reduceMotion) draw()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    // The picture: drawn on a 2D canvas of the shader's size, then handed to
    // the GPU. Only when its key or the size changes, never per frame.
    const picture = document.createElement("canvas")
    let pictured: string | undefined
    let pictureAge = 0
    const readTexture = () => {
      const { texture } = latest.current
      const changed = texture?.key !== pictured
      if (!texture || (!changed && picture.width === canvas.width && picture.height === canvas.height)) return
      if (pictured === undefined) {
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      }
      picture.width = canvas.width
      picture.height = canvas.height
      const context = picture.getContext("2d")
      if (!context) return
      const ratio = canvas.width / Math.max(1, canvas.clientWidth)
      context.scale(ratio, ratio)
      texture.draw(context)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
      if (changed) pictureAge = 0
      pictured = texture.key
    }

    // Size in device pixels, capped so big canvases stay cheap.
    let quality = 1
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio)
      const full = canvas.clientWidth * canvas.clientHeight * ratio * ratio
      const fit = quality * ratio * Math.min(1, Math.sqrt(maxPixels / Math.max(1, full)))
      const width = Math.max(1, Math.round(canvas.clientWidth * fit))
      const height = Math.max(1, Math.round(canvas.clientHeight * fit))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      set("u_resolution", [width, height])
    }
    const sizeObserver = new ResizeObserver(() => {
      resize()
      // Resizing clears the canvas: paint now rather than flash until the next frame.
      draw()
    })
    sizeObserver.observe(canvas)
    resize()

    // Pointer and hover, both eased so the picture never jumps.
    const target = hoverTarget?.current ?? canvas.parentElement ?? canvas
    const aim = [0.5, 0.5]
    const pointer = [0.5, 0.5]
    let hovering = false
    let hover = 0
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      aim[0] = (event.clientX - box.left) / box.width
      aim[1] = 1 - (event.clientY - box.top) / box.height
      // Arriving: start where the pointer is, not where it last left.
      if (hover < 0.01) [pointer[0], pointer[1]] = aim
    }
    const onEnter = () => (hovering = true)
    const onLeave = () => (hovering = false)
    target.addEventListener("pointermove", onMove)
    target.addEventListener("pointerenter", onEnter)
    target.addEventListener("pointerleave", onLeave)
    target.addEventListener("focusin", onEnter)
    target.addEventListener("focusout", onLeave)

    let frame = 0
    let last = performance.now()
    // Start a little way in, so the pattern is not at its origin.
    let clock = 4
    let pace = latest.current.speed
    let sampled = 0
    let sampledMs = 0

    /** Steps the resolution down while the average frame stays slow. */
    function watch(ms: number) {
      // A long gap is the page doing something else, such as loading.
      if (quality <= MIN_QUALITY || ms > 250) return
      sampledMs += ms
      if (++sampled < SAMPLE_FRAMES) return
      if (sampledMs / sampled > SLOW_FRAME_MS) {
        quality = Math.max(MIN_QUALITY, quality * 0.7)
        resize()
      }
      sampled = sampledMs = 0
    }

    function draw() {
      const { uniforms: own } = latest.current
      if (latest.current.palette !== painted) readPalette(reduceMotion)
      readTexture()
      // A still frame shows the picture already in place.
      set("u_textureAge", reduceMotion ? 1000 : pictureAge)
      set("u_time", clock)
      set("u_pointer", pointer)
      set("u_hover", hover)
      if (own) for (const [name, value] of Object.entries(typeof own === "function" ? own() : own)) set(name, value)
      gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop)
      const elapsed = now - last
      const delta = Math.min(elapsed, 100) / 1000
      last = now
      if (isPaused(canvas!)) return
      watch(elapsed)
      pace += (latest.current.speed - pace) * Math.min(1, delta * 2.5)
      clock += delta * pace
      pictureAge += delta
      hover += ((hovering ? 1 : 0) - hover) * Math.min(1, delta * 6)
      pointer[0] += (aim[0] - pointer[0]) * Math.min(1, delta * 12)
      pointer[1] += (aim[1] - pointer[1]) * Math.min(1, delta * 12)
      if (dyeing) mixDye(Math.min(1, delta * 4))
      draw()
    }

    draw()
    let viewObserver: IntersectionObserver | undefined
    if (reduceMotion) {
      repaint.current = draw
    } else {
      viewObserver = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame)
        if (!entry.isIntersecting) return
        last = performance.now()
        frame = requestAnimationFrame(loop)
      })
      viewObserver.observe(canvas)
    }
    setRunning(true)

    return () => {
      cancelAnimationFrame(frame)
      repaint.current = null
      themeObserver.disconnect()
      sizeObserver.disconnect()
      viewObserver?.disconnect()
      target.removeEventListener("pointermove", onMove)
      target.removeEventListener("pointerenter", onEnter)
      target.removeEventListener("pointerleave", onLeave)
      target.removeEventListener("focusin", onEnter)
      target.removeEventListener("focusout", onLeave)
      stopListening()
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
      releaseContext(canvas, gl)
      setRunning(false)
    }
  }, [canvasRef, fragment, maxPixelRatio, maxPixels, hoverTarget, reduceMotion, generation])

  return running
}

/**
 * For backdrops that ignore the pointer: a ref to the nearest ancestor that
 * does receive it (the section they decorate), to pass as `hoverTarget`.
 */
export function useBackdropTarget(ref: RefObject<HTMLElement | null>) {
  return useMemo<RefObject<HTMLElement | null>>(
    () => ({
      get current() {
        let element = ref.current?.parentElement ?? null
        while (element && getComputedStyle(element).pointerEvents === "none") element = element.parentElement
        return element
      },
    }),
    [ref]
  )
}
