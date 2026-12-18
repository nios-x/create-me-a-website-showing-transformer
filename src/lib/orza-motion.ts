/**
 * orza motion tokens for `motion/react`, from DESIGN.md (Motion & Micro-interactions).
 * Durations are in seconds, as Motion expects.
 */
import { useSyncExternalStore } from "react"

export const spring = {
  /** Toggles, dock icons, tab underlines. */
  snappy: { type: "spring", stiffness: 500, damping: 32 },
  /** Cards, dialogs, layout changes. */
  soft: { type: "spring", stiffness: 260, damping: 26 },
  /** Cursor-follow effects. */
  float: { type: "spring", stiffness: 120, damping: 18 },
} as const

export const duration = {
  hover: 0.15,
  press: 0.1,
  stateChange: 0.2,
  enter: 0.24,
  exit: 0.16,
  reveal: 0.7,
  revealStagger: 0.06,
  marquee: 40,
} as const

export const ease = {
  standard: [0.2, 0, 0, 1],
  enter: [0.22, 1, 0.36, 1],
  exit: [0.4, 0, 1, 1],
  reveal: [0.16, 1, 0.3, 1],
} as const

/** With reduced motion: opacity only, 150ms or less (DESIGN.md). */
export const reducedFade = { duration: 0.15, ease: "linear" } as const

/**
 * True while the tab is hidden or an ancestor carries `data-orza-paused`,
 * such as a gallery tile at rest or a closed panel. orza's looping effects
 * skip their ticks while paused; CSS loops pause with
 * `[[data-orza-paused]_&]:[animation-play-state:paused]`.
 */
export function isPaused(element: Element | null) {
  if (typeof document === "undefined") return true
  return document.hidden || Boolean(element?.closest("[data-orza-paused]"))
}

const reducedQuery = "(prefers-reduced-motion: reduce)"

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(reducedQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * Whether the user asked for reduced motion. Safe to use while hydrating
 * (false on the server and in the first client render, then the real
 * value) and it updates live when the setting changes. Keep the rendered
 * DOM the same either way; change transitions and behaviour instead.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false
  )
}
