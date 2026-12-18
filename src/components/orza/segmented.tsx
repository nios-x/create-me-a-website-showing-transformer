"use client"

import { LayoutGroup, motion } from "motion/react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import { createContext, useContext, useId, useState, type ComponentProps } from "react"

import { spring, usePrefersReducedMotion } from "../../lib/orza-motion"
import { cn } from "../../lib/orza-utils"

type SegmentedContextValue = { value: string; size: "sm" | "md" }
const SegmentedContext = createContext<SegmentedContextValue | null>(null)

/**
 * A row of two to five options where exactly one is on, such as a time range
 * or a view. The chosen segment is an ink key that slides to it (Motion
 * layoutId, snappy spring), with its icon in orange. Arrow keys move between
 * segments; it never ends up with none chosen. With reduced motion the key
 * jumps. Name it with aria-label.
 */
export function Segmented({
  value: valueProp,
  defaultValue,
  onValueChange,
  size = "md",
  disabled,
  loop = true,
  className,
  ...props
}: Omit<ComponentProps<"div">, "defaultValue" | "dir" | "onChange"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: "sm" | "md"
  disabled?: boolean
  /** Arrow keys wrap from the last segment to the first. */
  loop?: boolean
}) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? "")
  const value = valueProp ?? uncontrolled
  const id = useId()

  return (
    <SegmentedContext.Provider value={{ value, size }}>
      <LayoutGroup id={id}>
        <ToggleGroupPrimitive.Root
          type="single"
          data-slot="segmented"
          data-size={size}
          value={value}
          onValueChange={(next) => {
            // Pressing the chosen segment again would clear it; a segmented control always has one.
            if (!next) return
            setUncontrolled(next)
            onValueChange?.(next)
          }}
          disabled={disabled}
          loop={loop}
          className={cn(
            "inline-flex w-fit items-center gap-0.5 rounded-md bg-orza-surface p-0.5 shadow-hairline",
            size === "sm" ? "h-8" : "h-9",
            className
          )}
          {...props}
        />
      </LayoutGroup>
    </SegmentedContext.Provider>
  )
}

/** One segment. Icon-only segments need an aria-label. */
export function SegmentedItem({ value, className, children, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const context = useContext(SegmentedContext)
  const reduceMotion = usePrefersReducedMotion()
  const active = context?.value === value

  return (
    <ToggleGroupPrimitive.Item
      data-slot="segmented-item"
      value={value}
      className={cn(
        "relative isolate inline-flex h-full items-center justify-center gap-1.5 rounded-[8px] px-3 text-label-md whitespace-nowrap text-orza-secondary",
        "transition-colors duration-150 ease-standard not-disabled:hover:text-orza-primary",
        "data-[state=on]:text-orza-on-primary data-[state=on]:not-disabled:hover:text-orza-on-primary",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orza-flare",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[state=on]:[&_svg]:text-orza-sail-inverse",
        context?.size === "sm" && "px-2.5 text-label-sm",
        className
      )}
      {...props}
    >
      {active ? (
        <motion.span
          aria-hidden
          data-slot="segmented-thumb"
          layoutId="segmented-thumb"
          transition={reduceMotion ? { duration: 0 } : spring.snappy}
          className="absolute inset-0 -z-10 rounded-[inherit] bg-orza-primary shadow-[0_1px_2px_var(--orza-shadow-ambient)]"
        />
      ) : null}
      {children}
    </ToggleGroupPrimitive.Item>
  )
}
