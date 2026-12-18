import { Badge } from "../orza/badge"
import { ModuleKey } from "./SchematicCanvas"
import { BookOpen, ExternalLink, Hash } from "lucide-react"

interface FormulaCheatSheetProps {
  activeModule: ModuleKey
  onSelectModule: (key: ModuleKey) => void
}

interface FormulaItem {
  id: ModuleKey
  title: string
  equation: string
  variables: string
  explanation: string
}

export function FormulaCheatSheet({ activeModule, onSelectModule }: FormulaCheatSheetProps) {
  const formulas: FormulaItem[] = [
    {
      id: "multi-head-attention",
      title: "Scaled Dot-Product Attention",
      equation: "Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V",
      variables: "Q ∈ ℝ^(T×d_k), K ∈ ℝ^(T×d_k), V ∈ ℝ^(T×d_v), d_k = 64",
      explanation:
        "The dot product calculates cosine similarity between queries and keys. Dividing by √d_k prevents vanishing gradients in the softmax exponent for large dimensions.",
    },
    {
      id: "pos-encoding",
      title: "Sinusoidal Positional Encoding",
      equation: "PE(pos, 2i) = sin(pos / 10000^(2i/d_model)), PE(pos, 2i+1) = cos(pos / 10000^(2i/d_model))",
      variables: "pos ∈ [0, T-1], i ∈ [0, d_model/2 - 1], d_model = 512",
      explanation:
        "Allows the network to learn relative positions through linear projections, ensuring permutation invariance is broken without recurrent recurrence.",
    },
    {
      id: "feed-forward",
      title: "Position-wise Feed-Forward Network",
      equation: "FFN(x) = max(0, xW₁ + b₁)W₂ + b₂  (or GELU / SwiGLU)",
      variables: "W₁ ∈ ℝ^(512×2048), W₂ ∈ ℝ^(2048×512), b₁ ∈ ℝ^2048, b₂ ∈ ℝ^512",
      explanation:
        "Applies two linear transformations with a non-linear activation in between, identically and separately to each token position in the sequence.",
    },
    {
      id: "add-norm-1",
      title: "Layer Normalization & Residual Add",
      equation: "LayerNorm(x + Sublayer(x)) = ( (y - μ) / √(σ² + ε) ) · γ + β",
      variables: "μ, σ² computed over hidden dimension d_model, γ, β learnable vectors",
      explanation:
        "Residual skip connections allow gradients to flow unimpeded through dozens of stacked layers; LayerNorm stabilizes activations across batches.",
    },
    {
      id: "masked-mha",
      title: "Causal Masked Softmax",
      equation: "MaskedSoftmax(S)_ij = exp(S_ij + M_ij) / ∑_k exp(S_ik + M_ik),  M_ij = 0 if j ≤ i else -∞",
      variables: "M ∈ ℝ^(T×T), upper triangle filled with -∞",
      explanation:
        "Forces attention weights to future tokens to be strictly zero after softmax normalization, enabling step-by-step next-token prediction.",
    },
    {
      id: "linear-projection",
      title: "Logits Projection & Cross-Entropy Target",
      equation: "z = x_dec · W_vocab + b_vocab,   P(w_t | w_<t) = exp(z_t) / ∑_v exp(z_v)",
      variables: "W_vocab ∈ ℝ^(512×V), V = vocabulary size (e.g., 32,000 tokens)",
      explanation:
        "Projects final decoder 512-dimensional continuous hidden states into unnormalized log probabilities across the complete token vocabulary table.",
    },
  ]

  return (
    <section aria-labelledby="formula-cheatsheet-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-primary font-mono text-xs uppercase tracking-wider font-semibold">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Mathematical Grounding
          </div>
          <h2 id="formula-cheatsheet-heading" className="font-heading text-2xl sm:text-3xl font-bold mt-1">
            Core Transformer Equations
          </h2>
        </div>
        <p className="text-xs font-mono text-muted-foreground">
          Click any formula card to highlight its corresponding schematic node above.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {formulas.map((item) => {
          const isSelected = activeModule === item.id

          return (
            <button
              type="button"
              key={item.id}
              aria-label={`Highlight schematic module for ${item.title}`}
              onClick={() => onSelectModule(item.id)}
              className={`text-left rounded-ui border p-5 flex flex-col justify-between transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-border bg-card/80 hover:border-primary/50 hover:bg-card"
              }`}
            >
              <div className="space-y-3 w-full">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-1.5">
                    <Hash className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    {item.title}
                  </h3>
                  {isSelected && (
                    <Badge variant="outline" className="font-mono text-[10px] text-primary border-primary">
                      ACTIVE
                    </Badge>
                  )}
                </div>

                <div className="p-2.5 rounded-ui bg-muted/60 border border-border/80 font-mono text-xs font-semibold text-foreground overflow-x-auto">
                  <code>{item.equation}</code>
                </div>

                <div className="text-[11px] font-mono text-muted-foreground">
                  <span className="text-foreground/80 font-semibold">Tensors: </span>
                  {item.variables}
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.explanation}
                </p>
              </div>

              <div className="pt-4 border-t border-border/40 mt-4 flex items-center justify-between text-[11px] font-mono text-primary w-full">
                <span>View Node on 2D Blueprint</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
