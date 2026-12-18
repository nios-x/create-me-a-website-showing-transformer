import { useState } from "react"
import { Badge } from "../orza/badge"
import { Button } from "../orza/button"
import { Check, Sparkles as ShieldAlert, Sparkles, Split } from "lucide-react"

export function EncoderDecoderCompare() {
  const [causalMaskActive, setCausalMaskActive] = useState<boolean>(true)

  const sampleTokens = ["Deep", "learning", "models", "generate", "tokens"]

  return (
    <div className="rounded-ui border border-border bg-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-primary font-mono text-xs uppercase tracking-wider font-semibold">
            <Split className="h-4 w-4" aria-hidden="true" />
            Architecture Comparison
          </div>
          <h3 className="font-heading text-2xl sm:text-3xl font-bold mt-1">
            Encoder vs Decoder Sublayer Mechanics
          </h3>
          <p className="text-muted-foreground text-sm max-w-2xl mt-1">
            While both stacks share multi-head attention and feed-forward primitives, the Decoder enforces autoregressive causality through lower-triangular masking.
          </p>
        </div>

        <Button
          variant={causalMaskActive ? "primary" : "outline"}
          size="sm"
          onClick={() => setCausalMaskActive(!causalMaskActive)}
          className="font-mono text-xs shrink-0 self-start md:self-auto"
          aria-pressed={causalMaskActive}
        >
          {causalMaskActive ? "Causal Mask: ACTIVE" : "Causal Mask: UNMASKED"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Encoder Card */}
        <div className="rounded-ui border border-border/80 bg-background/50 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-lg flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Encoder (Bidirectional)
            </h4>
            <Badge variant="outline" className="font-mono text-[11px]">
              Full Context Visibility
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Every position attends to every other position across the entire sequence. Ideal for representation learning, classification, and feature extraction (e.g., BERT, RoBERTa).
          </p>

          {/* Full Attention Mask Grid */}
          <div className="border border-border rounded-ui p-3 bg-muted/20">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-2">
              Bidirectional Attention Mask (All 1s):
            </span>
            <div className="grid grid-cols-5 gap-1 font-mono text-center text-xs">
              {sampleTokens.map((_, r) =>
                sampleTokens.map((_, c) => (
                  <div
                    key={`enc-${r}-${c}`}
                    className="h-7 rounded bg-primary/20 border border-primary/40 flex items-center justify-center font-bold text-foreground text-[11px]"
                  >
                    1.0
                  </div>
                ))
              )}
            </div>
          </div>

          <ul className="text-xs space-y-2 text-muted-foreground font-mono">
            <li className="flex items-start gap-2">
              <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>Full parallel training &amp; inference over all T tokens</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>Self-attention only; no cross-attention inputs required</span>
            </li>
          </ul>
        </div>

        {/* Decoder Card */}
        <div className="rounded-ui border border-border/80 bg-background/50 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-lg flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent" />
              Decoder (Autoregressive)
            </h4>
            <Badge variant="outline" className="font-mono text-[11px]">
              {causalMaskActive ? "Lower-Triangular Mask" : "Unmasked Debug Mode"}
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Positions cannot attend to future subsequent tokens during generation. Masked elements are set to -∞ before softmax, nullifying downstream gradient flow.
          </p>

          {/* Causal Attention Mask Grid */}
          <div className="border border-border rounded-ui p-3 bg-muted/20">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-2">
              Causal Mask M_ij (t ≤ i condition):
            </span>
            <div className="grid grid-cols-5 gap-1 font-mono text-center text-xs">
              {sampleTokens.map((_, r) =>
                sampleTokens.map((_, c) => {
                  const isAllowed = !causalMaskActive || c <= r
                  return (
                    <div
                      key={`dec-${r}-${c}`}
                      className={`h-7 rounded border flex items-center justify-center font-bold text-[11px] transition-colors ${
                        isAllowed
                          ? "bg-primary/20 border-primary/40 text-foreground"
                          : "bg-muted/40 border-border/40 text-muted-foreground/40"
                      }`}
                    >
                      {isAllowed ? "1.0" : "-∞"}
                    </div>
                  )
                })
              )}
            </div>
          </div>

          <ul className="text-xs space-y-2 text-muted-foreground font-mono">
            <li className="flex items-start gap-2">
              <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>Strict causal ordering prevents future leakage at time t</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>KV-Cache enables fast O(1) step incremental decoding</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
