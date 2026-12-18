import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import type { ComponentProps } from "react"

import { cn } from "../../lib/orza-utils"
import { Quicksilver } from "./quicksilver"

export const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-label-sm whitespace-nowrap",
    "transition-[color,background-color] duration-150 ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orza-flare",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3",
  ],
  {
    variants: {
      variant: {
        default: "bg-orza-surface-raised text-orza-secondary [a&]:hover:text-orza-primary",
        // Ink in an edge of liquid metal: for the one thing that is new, featured or live.
        flare: "relative bg-orza-primary px-2.5 text-orza-on-primary",
        outline: "text-orza-secondary shadow-hairline [a&]:hover:text-orza-primary",
        // Status colours are for state only (deploy ready, build failed).
        info: "bg-orza-info/12 text-orza-info",
        success: "bg-orza-success/12 text-orza-success",
        warning: "bg-orza-warning/12 text-orza-warning",
        danger: "bg-orza-danger/12 text-orza-danger",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** Show a 6px status dot in the current colour. */
    dot?: boolean
  }

export function Badge({ className, variant, asChild = false, dot = false, children, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant ?? "default"}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {variant === "flare" ? <Quicksilver ring={1.5} heat={0.6} size={30} /> : null}
      {dot ? <span aria-hidden className={cn("size-1.5 rounded-full", variant === "flare" ? "bg-orza-sail-inverse" : "bg-current")} /> : null}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}
