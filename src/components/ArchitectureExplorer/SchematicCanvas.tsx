import { useState } from "react"
import { Badge } from "../orza/badge"
import { Button } from "../orza/button"
import { Play, Pause, RotateCcw, ZoomIn, ZoomOut, Compass } from "lucide-react"

export type ModuleKey =
  | "input-embedding"
  | "pos-encoding"
  | "multi-head-attention"
  | "add-norm-1"
  | "feed-forward"
  | "add-norm-2"
  | "masked-mha"
  | "cross-attention"
  | "linear-projection"
  | "softmax-output"

interface SchematicCanvasProps {
  activeModule: ModuleKey
  onSelectModule: (key: ModuleKey) => void
  stepIndex: number
  isPlaying: boolean
  onTogglePlay: () => void
  onReset: () => void
  onStepChange: (index: number) => void
  selectedHead: number
}

export function SchematicCanvas({
  activeModule,
  onSelectModule,
  stepIndex,
  isPlaying,
  onTogglePlay,
  onReset,
  onStepChange,
  selectedHead,
}: SchematicCanvasProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(1)

  const steps = [
    { key: "input-embedding", name: "01. Embedding + PE", tensor: "[B, T, 512]" },
    { key: "multi-head-attention", name: "02. Multi-Head Q·K·V", tensor: "[B, 8, T, 64]" },
    { key: "add-norm-1", name: "03. Residual + LayerNorm", tensor: "[B, T, 512]" },
    { key: "feed-forward", name: "04. Position-wise FFN", tensor: "[B, T, 2048] → 512" },
    { key: "cross-attention", name: "05. Decoder Cross-Attn", tensor: "[B, 8, T_dec, 64]" },
    { key: "linear-projection", name: "06. Output Projection", tensor: "[B, T, V=32000]" },
  ]

  const isHighlighted = (mod: ModuleKey) => activeModule === mod

  return (
    <div className="flex flex-col rounded-ui border border-border bg-card/60 backdrop-blur-sm overflow-hidden">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-4 py-3 bg-muted/40 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-foreground tracking-wide uppercase">
            <Compass className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            2D Blueprint Schematic
          </span>
          <span className="hidden sm:inline-block text-muted-foreground">|</span>
          <span className="hidden sm:inline-block text-muted-foreground font-mono">
            head: <span className="text-primary font-bold">h{selectedHead}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onTogglePlay}
            className="h-8 gap-1.5 font-mono text-xs"
            aria-label={isPlaying ? "Pause forward pass animation" : "Start forward pass animation"}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" /> Run Pass
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-8 w-8 p-0"
            aria-label="Reset forward pass animation to step 1"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>

          <div className="hidden sm:flex items-center gap-1 border-l border-border/60 pl-2">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.85, z - 0.1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-ui hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring text-muted-foreground hover:text-foreground"
              aria-label="Zoom out blueprint"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="tabular-nums px-1 text-muted-foreground text-[11px]">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(1.25, z + 0.1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-ui hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring text-muted-foreground hover:text-foreground"
              aria-label="Zoom in blueprint"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress Timeline Scrubber */}
      <div className="px-4 py-2 border-b border-border/40 bg-background/50 flex flex-wrap gap-2 items-center">
        <span className="text-[11px] font-mono text-muted-foreground uppercase">Phase:</span>
        <div className="flex flex-wrap gap-1.5 flex-1">
          {steps.map((st, idx) => (
            <button
              key={st.key}
              type="button"
              onClick={() => onStepChange(idx)}
              className={`text-[11px] font-mono px-2 py-0.5 rounded-ui border transition-colors ${
                stepIndex === idx
                  ? "border-primary bg-primary/20 text-primary-foreground font-semibold"
                  : "border-border/60 bg-muted/20 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {st.name}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive SVG Diagram viewport */}
      <div className="relative w-full overflow-x-auto p-4 sm:p-6 bg-gradient-to-b from-card/40 to-background flex justify-center items-center select-none">
        <div
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: "top center" }}
          className="transition-transform duration-200"
        >
          <svg
            viewBox="0 0 920 620"
            className="w-[900px] h-[600px] font-mono text-xs drop-shadow-sm"
            role="img"
            aria-label="Transformer 2D Architecture interactive block diagram showing Encoder stack on left and Decoder stack on right with data flow lines"
          >
            <defs>
              <pattern id="blueprint-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border/30" />
              </pattern>
              <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" className="text-primary" />
              </marker>
              <marker id="arrow-muted" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" className="text-muted-foreground" />
              </marker>
            </defs>

            {/* Blueprint Grid Canvas */}
            <rect width="920" height="620" fill="url(#blueprint-grid)" rx="8" />

            {/* Encoder Cluster Boundary */}
            <rect
              x="60"
              y="50"
              width="360"
              height="510"
              rx="12"
              fill="none"
              stroke="currentColor"
              strokeDasharray="4 4"
              className="text-border"
            />
            <text x="75" y="75" className="fill-muted-foreground text-[11px] uppercase tracking-wider font-semibold">
              ENCODER STACK (N × 6) · d_model=512
            </text>

            {/* Decoder Cluster Boundary */}
            <rect
              x="500"
              y="50"
              width="360"
              height="510"
              rx="12"
              fill="none"
              stroke="currentColor"
              strokeDasharray="4 4"
              className="text-border"
            />
            <text x="515" y="75" className="fill-muted-foreground text-[11px] uppercase tracking-wider font-semibold">
              DECODER STACK (N × 6) · d_model=512
            </text>

            {/* --- ENCODER PATH --- */}
            {/* 1. Input Embedding + PE */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Input Embedding and Positional Encoding"
              onClick={() => onSelectModule("pos-encoding")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("pos-encoding")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="100"
                y="480"
                width="280"
                height="50"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("pos-encoding") || isHighlighted("input-embedding")
                    ? "fill-primary/20 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="120" y="503" className="fill-foreground font-semibold text-xs">
                Input Embedding + Positional Encoding
              </text>
              <text x="120" y="520" className="fill-muted-foreground text-[10px] tabular-nums">
                x + PE(pos, 2i) · [B, T_in, 512]
              </text>
            </g>

            {/* Connection: Input to Multi-head Attention */}
            <line x1="240" y1="480" x2="240" y2="405" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 2. Multi-Head Attention (Encoder) */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Multi-Head Self-Attention module"
              onClick={() => onSelectModule("multi-head-attention")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("multi-head-attention")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="100"
                y="350"
                width="280"
                height="55"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("multi-head-attention")
                    ? "fill-primary/25 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="120" y="375" className="fill-foreground font-semibold text-xs">
                Multi-Head Self-Attention (8 Heads)
              </text>
              <text x="120" y="393" className="fill-muted-foreground text-[10px] tabular-nums">
                Concat(head₁..head₈)Wᵒ · d_k=64
              </text>
            </g>

            {/* Residual line around Self-Attention */}
            <path
              d="M 120 440 L 80 440 L 80 280 L 100 280"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              className="text-muted-foreground/60"
            />
            <text x="65" y="340" className="fill-muted-foreground text-[9px] -rotate-90">
              Residual Add
            </text>

            {/* Connection: MHA to Add & Norm 1 */}
            <line x1="240" y1="350" x2="240" y2="295" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 3. Add & Norm 1 */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Add and LayerNorm 1"
              onClick={() => onSelectModule("add-norm-1")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("add-norm-1")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="100"
                y="260"
                width="280"
                height="35"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("add-norm-1")
                    ? "fill-primary/20 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="150" y="282" className="fill-foreground font-semibold text-[11px]">
                Add & LayerNorm [B, T, 512]
              </text>
            </g>

            {/* Connection: Add&Norm1 to FFN */}
            <line x1="240" y1="260" x2="240" y2="205" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 4. Feed Forward Network */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Feed Forward Network module"
              onClick={() => onSelectModule("feed-forward")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("feed-forward")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="100"
                y="150"
                width="280"
                height="55"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("feed-forward")
                    ? "fill-primary/25 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="120" y="175" className="fill-foreground font-semibold text-xs">
                Feed-Forward Network (FFN)
              </text>
              <text x="120" y="193" className="fill-muted-foreground text-[10px] tabular-nums">
                max(0, xW₁ + b₁)W₂ + b₂ · d_ff=2048
              </text>
            </g>

            {/* Residual line around FFN */}
            <path
              d="M 120 230 L 80 230 L 80 110 L 100 110"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              className="text-muted-foreground/60"
            />

            {/* Connection: FFN to Add & Norm 2 */}
            <line x1="240" y1="150" x2="240" y2="125" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 5. Add & Norm 2 */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Add and LayerNorm 2"
              onClick={() => onSelectModule("add-norm-2")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("add-norm-2")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="100"
                y="90"
                width="280"
                height="35"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("add-norm-2")
                    ? "fill-primary/20 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="145" y="112" className="fill-foreground font-semibold text-[11px]">
                Add & LayerNorm [B, T, 512]
              </text>
            </g>

            {/* Cross Connection: Encoder Output Key & Value to Decoder */}
            <path
              d="M 380 107 C 450 107, 450 260, 540 260"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              markerEnd="url(#arrow)"
              className="text-primary stroke-dasharray-[4,2]"
            />
            <rect x="420" y="180" width="85" height="26" rx="4" className="fill-card stroke-border" />
            <text x="428" y="197" className="fill-primary font-mono text-[10px] font-bold">
              K, V vectors
            </text>

            {/* --- DECODER PATH --- */}
            {/* 6. Decoder Target Embedding */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Decoder Output Embedding"
              onClick={() => onSelectModule("pos-encoding")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("pos-encoding")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="540"
                y="480"
                width="280"
                height="50"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("pos-encoding")
                    ? "fill-primary/20 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="560" y="503" className="fill-foreground font-semibold text-xs">
                Output Embedding (Shifted Right)
              </text>
              <text x="560" y="520" className="fill-muted-foreground text-[10px] tabular-nums">
                Target Tokens + Positional Enc
              </text>
            </g>

            {/* Connection: Dec Embedding to Masked MHA */}
            <line x1="680" y1="480" x2="680" y2="425" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 7. Masked Multi-Head Attention */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Masked Multi-Head Attention"
              onClick={() => onSelectModule("masked-mha")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("masked-mha")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="540"
                y="370"
                width="280"
                height="55"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("masked-mha")
                    ? "fill-primary/25 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="560" y="395" className="fill-foreground font-semibold text-xs">
                Masked Multi-Head Attention
              </text>
              <text x="560" y="413" className="fill-muted-foreground text-[10px] tabular-nums">
                Causal Triangular Mask (t ≤ i)
              </text>
            </g>

            {/* Connection: Masked MHA to Cross Attention */}
            <line x1="680" y1="370" x2="680" y2="295" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 8. Cross Attention (Encoder-Decoder) */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Cross Attention module"
              onClick={() => onSelectModule("cross-attention")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("cross-attention")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="540"
                y="240"
                width="280"
                height="55"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("cross-attention")
                    ? "fill-primary/25 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="560" y="265" className="fill-foreground font-semibold text-xs">
                Encoder-Decoder Cross Attention
              </text>
              <text x="560" y="283" className="fill-muted-foreground text-[10px] tabular-nums">
                Q from Dec, K & V from Encoder
              </text>
            </g>

            {/* Connection: Cross Attention to Linear Head */}
            <line x1="680" y1="240" x2="680" y2="185" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 9. Linear Projection */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Linear Projection head"
              onClick={() => onSelectModule("linear-projection")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("linear-projection")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="540"
                y="145"
                width="280"
                height="40"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("linear-projection")
                    ? "fill-primary/20 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="600" y="170" className="fill-foreground font-semibold text-xs">
                Linear Projection [512 → V_size]
              </text>
            </g>

            {/* Connection: Linear to Softmax */}
            <line x1="680" y1="145" x2="680" y2="115" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" className="text-border" />

            {/* 10. Softmax Output Probabilities */}
            <g
              tabIndex={0}
              role="button"
              aria-label="Select Softmax Output Head"
              onClick={() => onSelectModule("softmax-output")}
              onKeyDown={(e) => e.key === "Enter" && onSelectModule("softmax-output")}
              className="cursor-pointer focus-visible:outline-none"
            >
              <rect
                x="540"
                y="80"
                width="280"
                height="35"
                rx="6"
                className={`transition-colors stroke-2 ${
                  isHighlighted("softmax-output")
                    ? "fill-primary/25 stroke-primary"
                    : "fill-card stroke-border hover:stroke-primary/50"
                }`}
              />
              <text x="605" y="102" className="fill-foreground font-semibold text-xs">
                Softmax Probabilities [0.0 - 1.0]
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Blueprint Legend / Status Footbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 px-4 py-3 bg-muted/20 text-xs font-mono">
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground">Active Focus:</span>
          <Badge variant="outline" className="font-mono text-primary border-primary/40 uppercase">
            {activeModule}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-muted-foreground text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary inline-block" /> Data Matrix flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-4 border-b border-dashed border-muted-foreground inline-block" /> Residual connection
          </span>
        </div>
      </div>
    </div>
  )
}
