"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import type { ComponentProps, MouseEvent } from "react"

import { cn } from "../../lib/orza-utils"
import { Quicksilver } from "./quicksilver"

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none",
    "transition-[color,background-color,box-shadow,scale] duration-150 ease-standard",
    "motion-safe:not-disabled:active:scale-[0.98] active:duration-100 active:ease-out",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orza-flare",
    "disabled:cursor-not-allowed disabled:opacity-40",
    "aria-disabled:pointer-events-none aria-disabled:opacity-40",
    "data-loading:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        // Keys: each has a bottom edge that the press takes away.
        // Ink, whose edge turns orange under the pointer.
        primary:
          "bg-orza-primary text-orza-on-primary shadow-[inset_0_-2px_0_color-mix(in_oklab,var(--orza-on-primary)_22%,transparent),0_1px_2px_var(--orza-shadow-ambient)] not-disabled:hover:shadow-[inset_0_-3px_0_var(--orza-sail),0_1px_2px_var(--orza-shadow-ambient)] not-disabled:active:shadow-none",
        secondary:
          "bg-orza-surface-overlay text-orza-primary shadow-[inset_0_0_0_1px_var(--orza-border-strong),inset_0_-3px_0_var(--orza-border-strong)] not-disabled:hover:shadow-[inset_0_0_0_1px_var(--orza-primary),inset_0_-3px_0_var(--orza-primary)] not-disabled:active:shadow-[inset_0_0_0_1px_var(--orza-primary)]",
        ghost:
          "bg-transparent text-orza-secondary not-disabled:hover:bg-orza-sail-muted not-disabled:hover:text-orza-primary",
        // The page's one signal: ink inside an edge of liquid metal, which the
        // pointer heats.
        flare: "bg-orza-primary text-orza-on-primary shadow-[0_1px_2px_var(--orza-shadow-ambient),0_8px_20px_-10px_var(--orza-shadow-deep)]",
        // An action that deletes or cannot be undone. A key in the danger colour,
        // whose edge darkens under the pointer.
        danger:
          "bg-orza-danger text-orza-on-primary shadow-[inset_0_-2px_0_rgb(0_0_0/0.22),0_1px_2px_var(--orza-shadow-ambient)] not-disabled:hover:shadow-[inset_0_-3px_0_rgb(0_0_0/0.32),0_1px_2px_var(--orza-shadow-ambient)] not-disabled:active:shadow-none",
      },
      size: {
        sm: "h-8 rounded-md px-3 text-label-sm",
        md: "h-9 rounded-md px-4 text-label-md",
        lg: "h-11 rounded-lg px-5 text-label-md",
        "icon-sm": "size-8 rounded-md",
        icon: "size-9 rounded-md",
        "icon-lg": "size-11 rounded-lg",
      },
    },
    compoundVariants: [{ variant: "ghost", size: ["sm", "md"], class: "px-3" }],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (a link, say) with button styles. */
    asChild?: boolean
    /** Swap the label for a spinner, keep the width, set aria-busy. */
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      onClick={handleClick}
      {...(asChild ? {} : { type: "button" })}
      {...props}
    >
      {variant === "flare" ? <Quicksilver ring={2.5} heat={0.4} /> : null}
      {loading ? <Spinner /> : null}
      <Slot.Slottable>
        {loading && !asChild ? (
          <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
        ) : (
          children
        )}
      </Slot.Slottable>
    </Comp>
  )
}

/** 14px spinner. Rotates; with reduced motion it pulses opacity instead. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("absolute inset-0 flex items-center justify-center", className)}
    >
      <svg
        viewBox="0 0 14 14"
        fill="none"
        className="size-3.5 motion-safe:animate-spin motion-reduce:animate-pulse"
      >
        <circle cx="7" cy="7" r="5.75" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        <path d="M12.75 7A5.75 5.75 0 0 0 7 1.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  )
}
