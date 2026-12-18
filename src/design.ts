/**
 * The design schema for this site, written by rwaft from the build plan.
 * Its colours and fonts are also Tailwind tokens in src/index.css: style with
 * those utilities (bg-primary, text-muted-foreground, font-heading) rather than
 * reading the raw values here.
 */
export const site = {
	"name": "AttentionMap 2D",
	"tagline": "An interactive, visual journey through the Transformer architecture",
	"kind": "website",
	"layout": "site",
	"pages": [
		{
			"name": "Architecture Explorer",
			"path": "/"
		},
		{
			"name": "Attention Sandbox",
			"path": "/sandbox"
		},
		{
			"name": "Model Zoo",
			"path": "/models"
		}
	],
	"design": {
		"mood": "technical editorial blueprint cyber-academic",
		"mode": "light",
		"palette": {
			"background": "#f8fafc",
			"foreground": "#0f172a",
			"card": "#ffffff",
			"cardForeground": "#0f172a",
			"primary": "#0284c7",
			"primaryForeground": "#ffffff",
			"secondary": "#9333ea",
			"secondaryForeground": "#ffffff",
			"muted": "#f1f5f9",
			"mutedForeground": "#64748b",
			"accent": "#f59e0b",
			"accentForeground": "#1e1302",
			"border": "#e2e8f0",
			"ring": "#0284c7"
		},
		"fonts": {
			"heading": "Space Grotesk",
			"body": "JetBrains Mono"
		},
		"radius": "sm"
	},
	"photoCredit": false
} as const
