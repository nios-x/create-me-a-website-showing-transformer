import { useState } from "react"
import { Badge } from "../orza/badge"
import { Button } from "../orza/button"
import { ModuleKey } from "./SchematicCanvas"
import { Code, Eye, Layers, Sparkles as Sliders } from "lucide-react"

interface InspectorDrawerProps {
  activeModule: ModuleKey
  selectedHead: number
  onSelectHead: (h: number) => void
}

export function InspectorDrawer({ activeModule, selectedHead, onSelectHead }: InspectorDrawerProps) {
  const [scaleFactor, setScaleFactor] = useState<number>(8) // sqrt(64) = 8
  const [temperature, setTemperature] = useState<number>(1.0)

  // Sample prompt tokens
  const tokens = ["The", "neural", "network", "attends", "to", "context"]

  // Head weights matrix simulation for the active head
  const headWeights: Record<number, number[][]> = {
    0: [
      [0.85, 0.05, 0.03, 0.02, 0.03, 0.02],
      [0.10, 0.70, 0.12, 0.03, 0.03, 0.02],
      [0.08, 0.15, 0.65, 0.08, 0.02, 0.02],
      [0.05, 0.12, 0.22, 0.52, 0.05, 0.04],
      [0.02, 0.04, 0.08, 0.14, 0.62, 0.10],
      [0.04, 0.08, 0.18, 0.20, 0.10, 0.40],
    ],
    1: [
      [0.40, 0.30, 0.15, 0.05, 0.05, 0.05],
      [0.05, 0.45, 0.35, 0.05, 0.05, 0.05],
      [0.02, 0.10, 0.50, 0.30, 0.04, 0.04],
      [0.01, 0.05, 0.20, 0.55, 0.15, 0.04],
      [0.02, 0.03, 0.05, 0.30, 0.50, 0.10],
      [0.05, 0.05, 0.10, 0.20, 0.30, 0.30],
    ],
    2: [
      [0.92, 0.02, 0.02, 0.01, 0.01, 0.02],
      [0.80, 0.12, 0.03, 0.02, 0.02, 0.01],
      [0.72, 0.08, 0.12, 0.04, 0.02, 0.02],
      [0.65, 0.10, 0.15, 0.06, 0.02, 0.02],
      [0.55, 0.12, 0.18, 0.08, 0.05, 0.02],
      [0.48, 0.14, 0.22, 0.10, 0.04, 0.02],
    ],
    3: [
      [0.20, 0.20, 0.20, 0.15, 0.15, 0.10],
      [0.10, 0.35, 0.25, 0.15, 0.10, 0.05],
      [0.05, 0.20, 0.40, 0.20, 0.10, 0.05],
      [0.02, 0.10, 0.30, 0.40, 0.10, 0.08],
      [0.05, 0.05, 0.15, 0.35, 0.30, 0.10],
      [0.08, 0.12, 0.20, 0.25, 0.15, 0.20],
    ],
    4: [
      [0.50, 0.10, 0.10, 0.10, 0.10, 0.10],
      [0.10, 0.50, 0.10, 0.10, 0.10, 0.10],
      [0.10, 0.10, 0.50, 0.10, 0.10, 0.10],
      [0.10, 0.10, 0.10, 0.50, 0.10, 0.10],
      [0.10, 0.10, 0.10, 0.10, 0.50, 0.10],
      [0.10, 0.10, 0.10, 0.10, 0.10, 0.50],
    ],
    5: [
      [0.30, 0.20, 0.20, 0.10, 0.10, 0.10],
      [0.15, 0.40, 0.25, 0.10, 0.05, 0.05],
      [0.10, 0.20, 0.45, 0.15, 0.05, 0.05],
      [0.05, 0.15, 0.25, 0.40, 0.10, 0.05],
      [0.05, 0.10, 0.15, 0.30, 0.35, 0.05],
      [0.05, 0.05, 0.10, 0.20, 0.30, 0.30],
    ],
    6: [
      [0.70, 0.10, 0.05, 0.05, 0.05, 0.05],
      [0.05, 0.70, 0.10, 0.05, 0.05, 0.05],
      [0.05, 0.05, 0.70, 0.10, 0.05, 0.05],
      [0.05, 0.05, 0.05, 0.70, 0.10, 0.05],
      [0.05, 0.05, 0.05, 0.05, 0.70, 0.10],
      [0.05, 0.05, 0.05, 0.05, 0.05, 0.75],
    ],
    7: [
      [0.60, 0.15, 0.10, 0.05, 0.05, 0.05],
      [0.20, 0.50, 0.15, 0.05, 0.05, 0.05],
      [0.10, 0.25, 0.45, 0.10, 0.05, 0.05],
      [0.05, 0.15, 0.30, 0.40, 0.05, 0.05],
      [0.05, 0.10, 0.20, 0.35, 0.25, 0.05],
      [0.05, 0.05, 0.15, 0.25, 0.25, 0.25],
    ],
  }

  const currentWeights = headWeights[selectedHead] || headWeights[0]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
      {/* Left panel: Inspector details */}
      <div className="lg:col-span-5 rounded-ui border border-border bg-card p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold">Tensor Inspector</h3>
          </div>
          <Badge variant="outline" className="font-mono text-xs text-primary">
            {activeModule}
          </Badge>
        </div>

        {/* Dynamic content based on active module */}
        <div className="space-y-4 font-mono text-xs">
          <div className="rounded-ui bg-muted/40 p-3 space-y-2 border border-border/60">
            <div className="flex justify-between text-muted-foreground">
              <span>Input Shape:</span>
              <span className="font-bold text-foreground">[B=1, T=6, D=512]</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Projection Probes:</span>
              <span className="font-bold text-primary">W_q, W_k, W_v ∈ ℝ^(512×512)</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Split Per Head:</span>
              <span className="font-bold text-foreground">d_k = 512 / 8 = 64</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Output Dimension:</span>
              <span className="font-bold text-foreground">W_o ∈ ℝ^(512×512)</span>
            </div>
          </div>

          {/* Attention Head Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Select Active Attention Head:
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onSelectHead(h)}
                  className={`h-9 rounded-ui font-mono text-xs transition-colors border ${
                    selectedHead === h
                      ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                      : "bg-muted/30 border-border/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                  aria-label={`Inspect attention head ${h}`}
                >
                  h{h}
                </button>
              ))}
            </div>
          </div>

          {/* Numerical Tweak Sliders */}
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Scaling Denominator (√d_k):</span>
                <span className="tabular-nums font-bold text-foreground">{scaleFactor}</span>
              </div>
              <input
                type="range"
                min="1"
                max="16"
                step="1"
                value={scaleFactor}
                onChange={(e) => setScaleFactor(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-muted rounded-lg cursor-pointer"
                aria-label="Scale factor square root d_k"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Softmax Temperature:</span>
                <span className="tabular-nums font-bold text-foreground">{temperature.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.0"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-full accent-primary h-1.5 bg-muted rounded-lg cursor-pointer"
                aria-label="Softmax temperature"
              />
            </div>
          </div>

          <div className="p-3 bg-muted/20 border border-border/50 rounded-ui text-muted-foreground leading-relaxed">
            <span className="text-foreground font-semibold">Head {selectedHead} Semantics: </span>
            {selectedHead === 0 && "Focuses on immediate previous syntactic modifiers and adjacent articles."}
            {selectedHead === 1 && "Tracks longer-range subject-verb agreement across clause barriers."}
            {selectedHead === 2 && "Attends strongly to root token [0] 'The', acting as sentence-level anchor."}
            {selectedHead === 3 && "Dispersed contextual diffusion capturing broad semantic theme."}
            {selectedHead === 4 && "Self-referential diagonal attention preserving local token identity."}
            {selectedHead >= 5 && "Syntactic relation binder across prepositional phrases."}
          </div>
        </div>
      </div>

      {/* Right panel: Softmax & Matrix Visualization */}
      <div className="lg:col-span-7 rounded-ui border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold">
              Softmax(Q·Kᵀ / √d_k) Affinity Matrix
            </h3>
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            Head #{selectedHead} · 6×6 Tokens
          </span>
        </div>

        {/* Matrix Heatmap */}
        <div className="overflow-x-auto">
          <div className="min-w-[420px]">
            {/* Header row with token keys */}
            <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center font-mono text-[11px] text-muted-foreground">
              <span className="text-left pl-1">Q \ K</span>
              {tokens.map((token, colIdx) => (
                <span key={colIdx} className="truncate font-semibold text-foreground/80" title={token}>
                  {token}
                </span>
              ))}
            </div>

            {/* Matrix rows */}
            {tokens.map((qToken, rowIdx) => (
              <div key={rowIdx} className="grid grid-cols-7 gap-1.5 mb-1.5 items-center font-mono text-xs">
                <span className="truncate text-muted-foreground text-[11px] font-semibold pr-1" title={qToken}>
                  {qToken}
                </span>
                {tokens.map((_, colIdx) => {
                  const rawVal = currentWeights[rowIdx][colIdx]
                  // Apply temperature scaling effect on visualization opacity
                  const adjustedVal = Math.min(1, Math.max(0, (rawVal ** (1 / temperature))))
                  const pct = Math.round(adjustedVal * 100)

                  return (
                    <div
                      key={colIdx}
                      tabIndex={0}
                      role="cell"
                      aria-label={`Attention from ${qToken} to ${tokens[colIdx]}: ${pct} percent`}
                      className="group relative h-10 rounded-ui border border-border/60 flex items-center justify-center font-mono text-[10px] tabular-nums transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                      style={{
                        backgroundColor: `rgba(var(--primary-rgb, 100 149 237), ${adjustedVal * 0.75 + 0.05})`,
                      }}
                    >
                      <span className="z-10 font-bold group-hover:scale-110 transition-transform">
                        .{pct < 10 ? `0${pct}` : pct}
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Formula Display */}
        <div className="mt-4 p-3 rounded-ui bg-muted/40 border border-border/80 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Code className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Active computation:</span>
          </div>
          <span className="font-bold text-foreground">
            A_{selectedHead} = softmax((X·W_q{selectedHead} · (X·W_k{selectedHead})ᵀ) / {scaleFactor})
          </span>
        </div>
      </div>
    </div>
  )
}
