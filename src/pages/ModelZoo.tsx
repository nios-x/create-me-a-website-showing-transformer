import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, BookOpen, Layers, Terminal, Sparkles, SlidersHorizontal, Eye } from "lucide-react"
import { Badge } from "../components/orza/badge"
import { Button } from "../components/orza/button"
import { FamilyTree } from "../components/ModelZoo/FamilyTree"
import { DiffViewer } from "../components/ModelZoo/DiffViewer"
import { ParamCalculator } from "../components/ModelZoo/ParamCalculator"
import type { ModelArchitectureId, ModelSpec } from "../types/transformer-zoo"

const CANONICAL_MODELS: ModelSpec[] = [
  {
    id: "vaswani",
    name: "Original Transformer",
    codeName: "Vaswani et al. (2017)",
    year: 2017,
    primaryPaper: "Attention Is All You Need",
    paperCitation: "arXiv:1706.03762",
    paradigm: "Encoder-Decoder",
    maskingType: "Cross + Causal",
    positionalEmbedding: "Sinusoidal (Absolute)",
    feedForwardRatio: 4,
    normPlacement: "Post-LN",
    activation: "ReLU",
    inputRepresentation: "BPE Tokens [batch, seq_len]",
    defaultHidden: 512,
    defaultLayers: 6,
    defaultHeads: 8,
    defaultVocabOrPatches: 37000,
    summary:
      "Dual-stack translation architecture combining a bidirectional self-attentive encoder with a causally-masked auto-regressive decoder wired through cross-attention queries.",
    blockBlueprint: {
      inputs: ["Input Embedding (512)", "Sinusoidal Fixed Pos (512)"],
      stack: [
        "Multi-Head Self-Attention",
        "LayerNorm + Residual Add",
        "Pointwise Feed-Forward (2048)",
        "Decoder Cross-Attention (Q from dec, K,V from enc)",
      ],
      outputs: ["Linear Projection", "Softmax Token Probabilities"],
    },
  },
  {
    id: "bert",
    name: "BERT",
    codeName: "Devlin et al. (2018)",
    year: 2018,
    primaryPaper: "BERT: Pre-training of Deep Bidirectional Transformers",
    paperCitation: "arXiv:1810.04805",
    paradigm: "Encoder-Only",
    maskingType: "None (Bidirectional)",
    positionalEmbedding: "Learned 1D Absolute",
    feedForwardRatio: 4,
    normPlacement: "Post-LN",
    activation: "GELU",
    inputRepresentation: "WordPiece Tokens + Segment IDs [batch, seq_len]",
    defaultHidden: 768,
    defaultLayers: 12,
    defaultHeads: 12,
    defaultVocabOrPatches: 30522,
    summary:
      "Unidirectional masking stripped out completely. Every token contextualizes concurrently with past and future tokens via Masked Language Modeling (MLM).",
    blockBlueprint: {
      inputs: ["Token + Segment + Learned Pos Embeddings (768)"],
      stack: [
        "Bidirectional Self-Attention (Unmasked)",
        "Post-LN Layer Normalization",
        "Dense Feed-Forward (3072, GeLU)",
        "Residual Sum & Output Dropout",
      ],
      outputs: ["[CLS] Representation / Token Classification Heads"],
    },
  },
  {
    id: "gpt",
    name: "GPT Autoregressive",
    codeName: "Radford et al. (2018-present)",
    year: 2018,
    primaryPaper: "Improving Language Understanding by Generative Pre-Training",
    paperCitation: "OpenAI Technical Report",
    paradigm: "Decoder-Only",
    maskingType: "Causal (Auto-regressive)",
    positionalEmbedding: "RoPE / Learned Absolute",
    feedForwardRatio: 4,
    normPlacement: "Pre-LN",
    activation: "SwiGLU / GeLU",
    inputRepresentation: "Byte-Pair Encoded BPE Tokens [batch, seq_len]",
    defaultHidden: 768,
    defaultLayers: 12,
    defaultHeads: 12,
    defaultVocabOrPatches: 50257,
    summary:
      "Strict lower-triangular causal attention mask prevents future token leakage. Pre-LayerNorm stabilization allows scale from millions to hundreds of billions of weights.",
    blockBlueprint: {
      inputs: ["Vocabulary Embedding + Rotary/Learned Pos (768)"],
      stack: [
        "Pre-Layer Normalization (RMSNorm/LayerNorm)",
        "Causal Triangular-Masked Multi-Head Attention",
        "Residual Addition",
        "MLP / SwiGLU Gated Feed-Forward (3072)",
      ],
      outputs: ["LM Head / Unembedding Matrix to Next-Token Logits"],
    },
  },
  {
    id: "vit",
    name: "Vision Transformer (ViT)",
    codeName: "Dosovitskiy et al. (2020)",
    year: 2020,
    primaryPaper: "An Image is Worth 16x16 Words",
    paperCitation: "arXiv:2010.11929",
    paradigm: "Vision-Encoder",
    maskingType: "Bidirectional Patch",
    positionalEmbedding: "Learned 1D/2D Patch",
    feedForwardRatio: 4,
    normPlacement: "Pre-LN",
    activation: "GELU",
    inputRepresentation: "16x16 Flattened Pixel Patches Projected [batch, num_patches, 768]",
    defaultHidden: 768,
    defaultLayers: 12,
    defaultHeads: 12,
    defaultVocabOrPatches: 196, // 14x14 patches for 224x224 image
    summary:
      "Treats 2D images directly as sequences of flattened 16x16 pixel patches projected into token vectors, matching or surpassing CNN inductive bias at compute scale.",
    blockBlueprint: {
      inputs: ["Linear Projection of Flattened Patches + Class Token + Pos"],
      stack: [
        "Pre-LN Normalization",
        "Bidirectional Patch Self-Attention",
        "Residual Highway",
        "Multi-Layer Perceptron (3072, GeLU)",
      ],
      outputs: ["MLP Classification Head on Class Token"],
    },
  },
]

export default function ModelZoo() {
  const [selectedModel, setSelectedModel] = useState<ModelSpec>(CANONICAL_MODELS[0])
  const [diffModelId, setDiffModelId] = useState<ModelArchitectureId>("gpt")

  const diffModel = CANONICAL_MODELS.find((m) => m.id === diffModelId) || CANONICAL_MODELS[2]

  return (
    <div className="min-h-dvh bg-background text-foreground font-body">
      {/* Blueprint Sub-Header Hero */}
      <section className="relative border-b border-border/80 bg-card/40 py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Badge variant="flare" className="font-mono text-xs">
                System Registry // 03
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                Canonical Weight Topologies
              </span>
            </div>

            <nav aria-label="Explorer navigation" className="flex items-center gap-2">
              <Link
                to="/"
                className="font-mono text-xs px-3 py-1.5 rounded border border-border hover:bg-muted/30 transition-colors flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Architecture Explorer</span>
              </Link>
              <Link
                to="/sandbox"
                className="font-mono text-xs px-3 py-1.5 rounded border border-border hover:bg-muted/30 transition-colors flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Attention Sandbox</span>
              </Link>
            </nav>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-5xl font-heading font-bold tracking-tight text-foreground">
              Transformer Model Zoo & Differential Blueprint
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Deconstruct the four seminal branches of the Transformer paradigm. Compare receptive mask constraints,
              positional encoding formulations, normalization ordering (Pre-LN vs Post-LN), and interactively calculate
              exact matrix parameter bounds for custom hidden sizes.
            </p>
          </div>

          {/* Quick HUD Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 font-mono text-xs">
            <div className="p-3 rounded-ui bg-background/60 border border-border">
              <span className="text-[10px] text-muted-foreground uppercase block">Architectures</span>
              <span className="text-foreground font-semibold">4 Canonical Variants</span>
            </div>
            <div className="p-3 rounded-ui bg-background/60 border border-border">
              <span className="text-[10px] text-muted-foreground uppercase block">Attention Receptive</span>
              <span className="text-foreground font-semibold">Bidirectional / Causal</span>
            </div>
            <div className="p-3 rounded-ui bg-background/60 border border-border">
              <span className="text-[10px] text-muted-foreground uppercase block">Norm Protocols</span>
              <span className="text-foreground font-semibold">Pre-LN vs Post-LN</span>
            </div>
            <div className="p-3 rounded-ui bg-background/60 border border-border">
              <span className="text-[10px] text-muted-foreground uppercase block">Modality</span>
              <span className="text-foreground font-semibold">Text Tokens / 2D Patches</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container with 3 ordered sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Section 1: Family Tree Selector */}
        <section aria-labelledby="section-family-tree">
          <FamilyTree
            models={CANONICAL_MODELS}
            selectedModel={selectedModel}
            onSelectModel={(model) => setSelectedModel(model)}
            onCompareWith={(id) => setDiffModelId(id)}
            diffModelId={diffModelId}
          />
        </section>

        {/* Section 2: Side-by-side Architectural Diff */}
        <section aria-labelledby="section-diff-matrix">
          <DiffViewer modelA={selectedModel} modelB={diffModel} />
        </section>

        {/* Section 3: Interactive Parameter Counter & Stack Estimator */}
        <section aria-labelledby="section-param-counter">
          <ParamCalculator currentModel={selectedModel} />
        </section>

        {/* Inter-page navigational bridge */}
        <section className="p-6 rounded-ui border border-border/80 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Ready to calculate attention weights in real-time?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">
              Test queries, keys, and values step-by-step with live token matrices.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/sandbox"
              className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2 rounded-ui bg-accent text-accent-foreground hover:bg-accent/90 transition-colors font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Launch Attention Sandbox</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
