import { useState } from "react";
import { Badge } from "../ui/Badge";
import { ArrowRight, Sparkles as GitCommit, RefreshCw, Zap } from "lucide-react";

interface ResidualFlowProps {
  activeToken: string;
  tokenIndex: number;
  qVec: number[];
  vVec: number[];
  attnWeights: number[];
}

export function ResidualFlowTracer({
  activeToken,
  tokenIndex,
  qVec,
  vVec,
  attnWeights,
}: ResidualFlowProps) {
  const [gamma, setGamma] = useState<number>(1.0);
  const [beta, setBeta] = useState<number>(0.0);

  // Compute 4-dim vectors
  const inputX = qVec.map((val) => Number((val * 1.25).toFixed(3)));
  // Simulated Attention Sublayer Output: Sum(weights_j * V_j)
  const attnOut = vVec.map((val, idx) => {
    const weightFactor = attnWeights[tokenIndex] ?? 0.25;
    return Number((val * weightFactor + 0.12 * (idx + 1)).toFixed(3));
  });

  // Step 1: Elementwise Addition (Residual Stream)
  const resSum = inputX.map((xVal, i) => Number((xVal + attnOut[i]).toFixed(3)));

  // Step 2: LayerNorm computation: mean and std dev
  const mean = Number((resSum.reduce((a, b) => a + b, 0) / resSum.length).toFixed(3));
  const variance = Number(
    (resSum.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / resSum.length).toFixed(4)
  );
  const std = Math.sqrt(variance + 1e-5);

  // Step 3: LayerNorm output = gamma * ((x - mean) / std) + beta
  const normOut = resSum.map((val) => {
    const standardized = (val - mean) / std;
    return Number((standardized * gamma + beta).toFixed(3));
  });

  return (
    <div className="rounded-ui border border-border bg-card p-6 font-body text-card-foreground">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-heading text-xs tracking-wider text-muted-foreground uppercase">
              Phase 03 // Feedforward Bridge
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              O(N) Add &amp; Norm
            </Badge>
          </div>
          <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Residual Stream &amp; LayerNorm Tracer
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Tracing vector coordinates through <code className="text-foreground">x + Sublayer(x)</code> and subsequent variance-stabilizing LayerNorm for active token{" "}
            <span className="rounded-ui border border-border bg-muted/40 px-1.5 py-0.5 font-mono font-medium text-foreground">
              &quot;{activeToken}&quot; (pos {tokenIndex})
            </span>.
          </p>
        </div>

        {/* Dynamic Scale & Shift controls */}
        <div className="flex flex-wrap items-center gap-3 rounded-ui border border-border/80 bg-background/50 p-3 font-mono text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="gamma-input" className="text-muted-foreground">
              Learnable &gamma;:
            </label>
            <input
              id="gamma-input"
              type="number"
              step="0.1"
              min="0.1"
              max="3"
              value={gamma}
              onChange={(e) => setGamma(parseFloat(e.target.value) || 1.0)}
              className="w-16 rounded-ui border border-border bg-background px-2 py-1 font-mono text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="beta-input" className="text-muted-foreground">
              Shift &beta;:
            </label>
            <input
              id="beta-input"
              type="number"
              step="0.05"
              min="-2"
              max="2"
              value={beta}
              onChange={(e) => setBeta(parseFloat(e.target.value) || 0.0)}
              className="w-16 rounded-ui border border-border bg-background px-2 py-1 font-mono text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setGamma(1.0);
              setBeta(0.0);
            }}
            className="flex h-7 items-center gap-1 rounded-ui border border-border px-2 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            aria-label="Reset LayerNorm parameters"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Signal Flow Diagram */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Node 1: Primary Stream X */}
        <div className="relative rounded-ui border border-border bg-background/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-muted-foreground uppercase">
              Stream Input x
            </span>
            <Badge variant="secondary" className="font-mono text-[10px]">
              d_model=4
            </Badge>
          </div>
          <p className="mb-3 text-[11px] text-muted-foreground">
            Original projection arriving from embedding or prior encoder layer.
          </p>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
            {inputX.map((val, i) => (
              <div
                key={i}
                className="flex flex-col items-center rounded-ui border border-border/60 bg-muted/20 p-1.5 text-center"
              >
                <span className="text-[10px] text-muted-foreground">d_{i}</span>
                <span className="font-semibold tabular-nums text-foreground">{val.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
            <span>Gradient highway</span>
            <span className="text-primary font-mono text-[10px]">Direct skip</span>
          </div>
        </div>

        {/* Node 2: Multi-Head Sublayer Out */}
        <div className="relative rounded-ui border border-border bg-background/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-muted-foreground uppercase">
              Attn Out Sublayer(x)
            </span>
            <Zap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          </div>
          <p className="mb-3 text-[11px] text-muted-foreground">
            Aggregated context vector weighted across attended tokens.
          </p>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
            {attnOut.map((val, i) => (
              <div
                key={i}
                className="flex flex-col items-center rounded-ui border border-border/60 bg-muted/20 p-1.5 text-center"
              >
                <span className="text-[10px] text-muted-foreground">v_{i}</span>
                <span className="font-semibold tabular-nums text-foreground">{val.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
            <span>Residual contribution</span>
            <span className="font-mono text-[10px] text-foreground">W_O * concat</span>
          </div>
        </div>

        {/* Node 3: Add Step */}
        <div className="relative rounded-ui border border-border bg-background/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-muted-foreground uppercase">
              Sum: x + Sublayer
            </span>
            <GitCommit className="h-3.5 w-3.5 text-foreground" aria-hidden="true" />
          </div>
          <p className="mb-3 text-[11px] text-muted-foreground">
            Unbroken skip connection keeps backprop gradients alive across deep stacks.
          </p>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
            {resSum.map((val, i) => (
              <div
                key={i}
                className="flex flex-col items-center rounded-ui border border-primary/30 bg-primary/5 p-1.5 text-center"
              >
                <span className="text-[10px] text-muted-foreground">s_{i}</span>
                <span className="font-bold tabular-nums text-foreground">{val.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
            <span>&mu;={mean.toFixed(2)}</span>
            <span>&sigma;&sup2;={variance.toFixed(2)}</span>
          </div>
        </div>

        {/* Node 4: LayerNorm Output */}
        <div className="relative rounded-ui border border-primary/50 bg-primary/10 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-foreground uppercase">
              LayerNorm(x + Sub)
            </span>
            <Badge variant="default" className="font-mono text-[10px]">
              Ready for FFN
            </Badge>
          </div>
          <p className="mb-3 text-[11px] text-muted-foreground">
            Per-token normalization: <code className="text-foreground">&gamma;((x-&mu;)/&sigma;) + &beta;</code>
          </p>
          <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
            {normOut.map((val, i) => (
              <div
                key={i}
                className="flex flex-col items-center rounded-ui border border-border bg-background/90 p-1.5 text-center shadow-xs"
              >
                <span className="text-[10px] text-muted-foreground">y_{i}</span>
                <span className="font-mono font-bold tabular-nums text-foreground">
                  {val.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-2 font-mono text-[11px] text-foreground">
            <span>Unit Variance</span>
            <span className="text-xs">&rarr; W1 * x + b1</span>
          </div>
        </div>
      </div>

      {/* Signal Formula callout bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-ui border border-border/70 bg-muted/20 p-4 font-mono text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-primary/20 px-2 py-0.5 font-bold text-primary">
            THEORY
          </span>
          <span className="text-muted-foreground">
            LayerNorm is computed independently for each sample along the hidden channel dimension (unlike BatchNorm which batches across instances).
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-foreground font-semibold">
          <span>LN(z) = [ (z - E[z]) / &radic;(Var[z] + &epsilon;) ] &odot; &gamma; + &beta;</span>
          <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
