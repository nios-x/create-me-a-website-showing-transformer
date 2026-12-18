"use client"

import { Slider as SliderPrimitive } from "radix-ui"
import { useId, useState, type ComponentProps, type ReactNode } from "react"

import { cn } from "../../lib/orza-utils"
import { Quicksilver } from "./quicksilver"

/**
 * A value on a track. Drag it, or use the arrow keys (Page Up and Page Down
 * take bigger steps, Home and End jump to the ends). Pass two values for a
 * range. With a label, the current value sits at the end of the label row.
 */
export function Slider({
  label,
  format = String,
  value: valueProp,
  defaultValue = [0],
  onValueChange,
  className,
  "aria-label": ariaLabel,
  thumbLabels,
  ...props
}: Omit<ComponentProps<typeof SliderPrimitive.Root>, "asChild" | "children"> & {
  /** Visible label above the track. Without one, pass aria-label. */
  label?: ReactNode
  /** Turns the number into the text people see and screen readers hear, such as 0.5 into "50%". */
  format?: (value: number) => string
  /**
   * What each thumb of a range is, added to its label so a screen reader can
   * tell them apart. Defaults to "minimum" and "maximum" for two thumbs.
   */
  thumbLabels?: string[]
}) {
  const id = useId()
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const range = value.length > 1
  const thumbLabel = (index: number) =>
    thumbLabels?.[index] ?? (value.length === 2 ? ["minimum", "maximum"][index] : `value ${index + 1}`)

  const track = (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      onValueChange={(next) => {
        setUncontrolled(next)
        onValueChange?.(next)
      }}
      className={cn(
        "group/slider relative flex h-5 w-full touch-none items-center select-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-40",
        !label && className
      )}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-orza-border-strong">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full">
          <Quicksilver heat={0.8} size={56} hover="[data-slot=slider]" className="rounded-none" />
        </SliderPrimitive.Range>
      </SliderPrimitive.Track>
      {value.map((current, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          // One thumb takes the slider's name. Each thumb of a range adds what it is,
          // such as "Price, minimum", so the two are not announced alike.
          aria-label={label ? undefined : range && ariaLabel ? `${ariaLabel}, ${thumbLabel(index)}` : ariaLabel}
          aria-labelledby={label ? (range ? `${id} ${id}-thumb-${index}` : id) : undefined}
          aria-valuetext={format(current)}
          className={cn(
            "block size-4.5 rounded-full bg-orza-surface-overlay shadow-[inset_0_0_0_2px_var(--orza-primary),0_1px_3px_var(--orza-shadow-deep)]",
            "transition-[scale,box-shadow] duration-150 ease-standard motion-safe:not-data-disabled:active:scale-95",
            "not-data-disabled:hover:shadow-[inset_0_0_0_2px_var(--orza-primary),0_0_0_5px_var(--orza-sail-muted)]",
            "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orza-flare",
            // A 24px target around the 16px thumb.
            "after:absolute after:-inset-1 after:rounded-full"
          )}
        />
      ))}
    </SliderPrimitive.Root>
  )

  if (!label) return track

  return (
    <div data-slot="slider-field" className={cn("flex w-full flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <span id={id} className="text-label-sm text-orza-secondary">
          {label}
        </span>
        <span aria-hidden className="font-mono text-mono-md text-orza-primary tabular-nums">
          {value.map(format).join(" – ")}
        </span>
      </div>
      {/* Read only through each range thumb's aria-labelledby. */}
      {range
        ? value.map((_, index) => (
            <span key={index} id={`${id}-thumb-${index}`} hidden>
              {thumbLabel(index)}
            </span>
          ))
        : null}
      {track}
    </div>
  )
}
