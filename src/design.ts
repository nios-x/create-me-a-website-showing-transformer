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
		"mode": "dark",
		"palette": {
			"background": "#0b0f17",
			"foreground": "#e2e8f0",
			"card": "#131b2a",
			"cardForeground": "#f8fafc",
			"primary": "#38bdf8",
			"primaryForeground": "#041527",
			"secondary": "#a855f7",
			"secondaryForeground": "#0a0a0a",
			"muted": "#1e293b",
			"mutedForeground": "#94a3b8",
			"accent": "#f59e0b",
			"accentForeground": "#1e1302",
			"border": "#1e293b",
			"ring": "#38bdf8"
		},
		"fonts": {
			"heading": "Space Grotesk",
			"body": "JetBrains Mono"
		},
		"radius": "sm"
	},
	"photoCredit": false
} as const
