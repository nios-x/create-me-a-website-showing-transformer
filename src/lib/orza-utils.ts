import { createCn } from "cn/config"

/**
 * Class merging that knows orza's design tokens.
 *
 * Stock `cn` (and tailwind-merge) read unknown `text-*` classes as colours,
 * so `cn("text-label-md", "text-orza-secondary")` would drop the type size.
 * Registering the token names keeps size and colour separate.
 *
 * Keep these lists in step with the @theme block in globals.css;
 * `pnpm registry:build` fails if they drift.
 */
export const orzaTokens = {
  text: [
    "display-xl",
    "display-lg",
    "display-serif",
    "headline-lg",
    "headline-md",
    "headline-sm",
    "title-md",
    "body-lg",
    "body-md",
    "body-sm",
    "label-md",
    "label-sm",
    "mono-md",
    "eyebrow",
  ],
  shadow: ["hairline", "raised", "overlay", "soft", "glow"],
  ease: ["standard", "enter", "exit", "reveal"],
} as const

export const cn = createCn({
  extend: {
    theme: {
      text: [...orzaTokens.text],
      shadow: [...orzaTokens.shadow],
      ease: [...orzaTokens.ease],
    },
  },
})
