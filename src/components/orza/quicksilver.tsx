"use client"

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react"

import { compile, readColour } from "../../lib/orza-gl"
import { isPaused, usePrefersReducedMotion } from "../../lib/orza-motion"
import { cn } from "../../lib/orza-utils"

/**
 * Liquid metal. Long warped bands reflect a bright sky above and a dark floor
 * below, and where a band turns it catches orange. Heat widens that strip
 * until the whole surface is molten. Bands are the same size in CSS pixels on
 * every surface, so a 2px ring and a wide bar look cut from one sheet.
 */
const metal = `
precision highp float;
uniform vec2 u_resolution;
uniform float u_ratio;
uniform float u_time;
uniform float u_size;
uniform float u_heat;
uniform float u_hover;
uniform vec2 u_pointer;
uniform vec3 u_color;
uniform float u_white;

void main() {
  vec2 css = gl_FragCoord.xy / u_ratio;
  vec2 p = css / u_size;
  float t = u_time;

  vec2 q = vec2(p.x * 0.45, p.y);
  q += 0.22 * vec2(sin(q.y * 3.0 + t * 1.1), cos(q.x * 3.5 - t * 0.9));
  float m = 0.5 + 0.5 * sin(q.x * 5.0 + q.y * 3.0 + t * 1.4 + 1.2 * sin(q.y * 4.0 - t));

  float sky = smoothstep(0.0, 1.0, gl_FragCoord.y / u_resolution.y);
  float shine = smoothstep(0.05, 0.95, mix(m, sky, 0.42));
  vec3 col = mix(vec3(0.09, 0.09, 0.11), vec3(0.98, 0.98, 1.0), pow(shine, 1.25));
  col += smoothstep(0.9, 1.0, m) * sky * 0.35;
  col = min(col, vec3(1.0)) * u_white;

  // The pointer heats the metal around it.
  vec2 d = (css - u_pointer) / 110.0;
  float heat = clamp(u_heat + u_hover * exp(-dot(d, d)), 0.0, 1.0);
  float strip = smoothstep(0.46 - 0.5 * heat, 0.5 - 0.3 * heat, m) * (1.0 - smoothstep(0.5 + 0.36 * heat, 0.56 + 0.52 * heat, m));
  vec3 molten = u_color * (0.5 + 0.72 * shine) + vec3(1.0, 0.9, 0.75) * smoothstep(0.82, 1.0, shine) * 0.3;
  col = mix(col, molten, strip * smoothstep(0.0, 0.06, heat));

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

type Look = { heat: number; flow: number; size: number; color: string; onHover: boolean; edge: boolean }

type Surface = {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  look: Look
  visible: boolean
  hovering: boolean
  hover: number
  heat: number
  pace: number
  clock: number
  aim: [number, number]
  rgb: number[]
  /** The brightest chrome: held back on a light page, most of all for an edge, or the bright parts would vanish. */
  white: number
}

/*
 * One WebGL context draws every surface on the page, one after another, and
 * each copies its picture into a 2D canvas of its own. Browsers allow about 16
 * live contexts; this way a hundred switches cost one.
 */
type Engine = { canvas: HTMLCanvasElement; gl: WebGLRenderingContext; at: Record<string, WebGLUniformLocation | null> }
let engine: Engine | null | undefined
const surfaces = new Set<Surface>()
let frame = 0
let last = 0

/** The metal moves slowly, so 30 frames a second look the same as 60. */
const FRAME_MS = 1000 / 30
/** It has no fine detail either, so big surfaces are drawn small and scaled up. */
const MAX_PIXELS = 90_000

function getEngine() {
  if (engine !== undefined) return engine
  engine = null
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false })
  if (!gl) return engine
  const vertex = compile(gl, gl.VERTEX_SHADER, "attribute vec2 a_position; void main() { gl_Position = vec4(a_position, 0.0, 1.0); }")
  const fragment = compile(gl, gl.FRAGMENT_SHADER, metal)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return engine
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return engine
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "a_position")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const at = Object.fromEntries(
    ["resolution", "ratio", "time", "size", "heat", "hover", "pointer", "color", "white"].map((name) => [name, gl.getUniformLocation(program, `u_${name}`)])
  )
  // If the browser takes the context away, the last picture stays; a new one is made on the next draw.
  canvas.addEventListener("webglcontextlost", () => {
    engine = undefined
  })
  engine = { canvas, gl, at }
  return engine
}

function paint(surface: Surface) {
  const metalEngine = getEngine()
  const { canvas, context, look } = surface
  const { clientWidth, clientHeight } = canvas
  if (!metalEngine || !clientWidth || !clientHeight) return
  const { gl, at } = metalEngine
  const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (clientWidth * clientHeight)))
  const width = Math.max(1, Math.round(clientWidth * ratio))
  const height = Math.max(1, Math.round(clientHeight * ratio))
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  // The shared canvas only grows, so it settles at the largest surface.
  if (metalEngine.canvas.width < width) metalEngine.canvas.width = width
  if (metalEngine.canvas.height < height) metalEngine.canvas.height = height
  gl.viewport(0, 0, width, height)
  gl.uniform2f(at.resolution, width, height)
  gl.uniform1f(at.ratio, ratio)
  gl.uniform1f(at.time, surface.clock)
  gl.uniform1f(at.size, look.size)
  gl.uniform1f(at.heat, surface.heat)
  gl.uniform1f(at.hover, surface.hover)
  gl.uniform2f(at.pointer, surface.aim[0], surface.aim[1])
  gl.uniform3f(at.color, surface.rgb[0], surface.rgb[1], surface.rgb[2])
  gl.uniform1f(at.white, surface.white)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  // WebGL counts rows from the bottom, so the picture is at the foot of the shared canvas.
  context.drawImage(metalEngine.canvas, 0, metalEngine.canvas.height - height, width, height, 0, 0, width, height)
}

const asleep = (surface: Surface) => surface.look.onHover && !surface.hovering && surface.hover < 0.01

function loop(now: number) {
  frame = surfaces.size > 0 ? requestAnimationFrame(loop) : 0
  if (now - last < FRAME_MS - 2) return
  const delta = Math.min(now - last, 100) / 1000
  last = now
  for (const surface of surfaces) {
    if (!surface.visible || asleep(surface) || isPaused(surface.canvas)) continue
    const { look } = surface
    surface.hover += ((surface.hovering ? 1 : 0) - surface.hover) * Math.min(1, delta * 7)
    surface.heat += (look.heat - surface.heat) * Math.min(1, delta * 3)
    surface.pace += (look.flow * (0.3 + 0.5 * surface.heat + 0.5 * surface.hover) - surface.pace) * Math.min(1, delta * 3)
    surface.clock += delta * surface.pace
    paint(surface)
  }
}

/**
 * Liquid metal for any component. Put it inside an element that is `relative`
 * (or otherwise positioned) and it takes that element's size and corners: with
 * `ring` it is a thin edge on top, without it fills the element. It is cool
 * chrome with a strip of orange; raise `heat` when something is live, on or
 * chosen, and the orange spreads. The pointer heats it where it is.
 *
 * Decorative only (aria-hidden), and it never takes the pointer. Every surface
 * on the page shares one WebGL context. It draws only while on screen; with
 * reduced motion it is one still frame, and without WebGL plain colour.
 */
export function Quicksilver({
  ring,
  heat = 0.2,
  flow = 1,
  size = 48,
  color = "--orza-sail",
  hover = "parent",
  onHover = false,
  className,
  style,
  ...props
}: Omit<ComponentProps<"span">, "children" | "color"> & {
  /** Edge width in pixels. Leave out to fill the whole element. */
  ring?: number
  /** 0 is chrome, 1 is molten. Changes ease in. */
  heat?: number
  /** Multiplies how fast it flows. */
  flow?: number
  /** Width of the bands, in pixels. */
  size?: number
  /** What it turns when hot: a CSS colour or token name. */
  color?: string
  /** Whose pointer heats it: the parent, or the closest ancestor that matches a selector. */
  hover?: "parent" | (string & {})
  /** Show it only while that element is hovered or holds focus. */
  onHover?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const surfaceRef = useRef<Surface | null>(null)
  const [running, setRunning] = useState(false)
  const [shown, setShown] = useState(false)
  const reduceMotion = usePrefersReducedMotion()
  const edge = ring !== undefined
  const look = { heat, flow, size, color, onHover, edge }
  const latest = useRef(look)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
    if (!canvas || !context || !probe || !getEngine()) return
    const wrap = canvas.parentElement!
    // What the edge lies against is the page outside its element.
    const whitest = () => (wrap.parentElement?.parentElement?.closest(".dark") ? 1 : latest.current.edge ? 0.76 : 0.86)
    const target = (hover === "parent" ? wrap.parentElement : wrap.closest(hover)) ?? wrap

    const surface: Surface = {
      canvas,
      context,
      look: latest.current,
      visible: false,
      hovering: false,
      hover: 0,
      heat: latest.current.heat,
      pace: latest.current.flow * 0.4,
      // Neighbours start at different moments, so a row of them does not move as one.
      clock: 4 + (reduceMotion ? 0 : (surfaces.size % 7) * 1.7),
      aim: [-999, -999],
      rgb: readColour(canvas, latest.current.color, probe),
      white: whitest(),
    }
    surfaceRef.current = surface
    const still = () => {
      if (!reduceMotion) return
      surface.heat = surface.look.heat
      surface.hover = 0
      paint(surface)
    }

    const move = (event: Event) => {
      const { clientX, clientY } = event as PointerEvent
      const box = canvas.getBoundingClientRect()
      const unscale = canvas.clientWidth / (box.width || 1)
      surface.aim = [(clientX - box.left) * unscale, (box.bottom - clientY) * unscale]
    }
    const enter = (event: Event) => {
      if (event.type === "focusin") surface.aim = [canvas.clientWidth / 2, canvas.clientHeight]
      surface.hovering = true
      setShown(true)
    }
    const leave = () => {
      surface.hovering = target.querySelector(":focus-visible") !== null
      setShown(surface.hovering)
    }
    const listeners = [
      ["pointermove", move],
      ["pointerenter", enter],
      ["pointerleave", leave],
      ["focusin", enter],
      ["focusout", leave],
    ] as const
    listeners.forEach(([name, listener]) => target.addEventListener(name, listener))

    const view = new IntersectionObserver(([entry]) => {
      surface.visible = entry.isIntersecting
    })
    view.observe(canvas)
    const sizes = new ResizeObserver(() => paint(surface))
    sizes.observe(canvas)
    const theme = new MutationObserver(() => {
      surface.rgb = readColour(canvas, surface.look.color, probe)
      surface.white = whitest()
      still()
    })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    paint(surface)
    setRunning(true)
    if (!reduceMotion) {
      surfaces.add(surface)
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }

    return () => {
      surfaces.delete(surface)
      surfaceRef.current = null
      listeners.forEach(([name, listener]) => target.removeEventListener(name, listener))
      view.disconnect()
      sizes.disconnect()
      theme.disconnect()
      setRunning(false)
    }
  }, [hover, reduceMotion])

  // New props reach the running surface without restarting it.
  useEffect(() => {
    const next = { heat, flow, size, color, onHover, edge }
    latest.current = next
    const surface = surfaceRef.current
    if (!surface) return
    if (surface.look.color !== color) {
      const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      if (probe) surface.rgb = readColour(surface.canvas, color, probe)
    }
    surface.look = next
    if (reduceMotion) {
      surface.heat = heat
      paint(surface)
    }
  }, [heat, flow, size, color, onHover, edge, reduceMotion])

  // A ring: everything but the middle, cut out with a mask so the corners follow the element's own.
  const cut: CSSProperties | undefined = ring
    ? {
        padding: ring,
        maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
        maskClip: "content-box, border-box",
        maskComposite: "exclude",
        WebkitMaskComposite: "xor",
      }
    : undefined

  return (
    <span
      aria-hidden
      data-slot="quicksilver"
      data-running={running ? "" : undefined}
      className={cn(
        "pointer-events-none absolute inset-0 block overflow-hidden rounded-[inherit]",
        onHover && "opacity-0 transition-opacity duration-300 ease-standard data-shown:opacity-100",
        className
      )}
      data-shown={shown ? "" : undefined}
      style={{ ...cut, ...(running ? undefined : { backgroundColor: color.startsWith("--") ? `var(${color})` : color }), ...style }}
      {...props}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </span>
  )
}
