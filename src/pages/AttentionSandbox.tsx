import { useState } from "react";
import { Link } from "react-router-dom";
import { Section, Container } from "../components/ui/Section";
import { Badge } from "../components/ui/Badge";
import { TokenSequenceInput } from "../components/AttentionSandbox/TokenSequenceInput";
import { AttentionHeatmapGrid } from "../components/AttentionSandbox/AttentionHeatmapGrid";
import { ResidualFlowTracer } from "../components/AttentionSandbox/ResidualFlowTracer";
import { computeAttentionMatrix, generateTokenVectors } from "../components/AttentionSandbox/mathUtils";
import { ArrowRight, Binary, Cpu, Network } from "lucide-react";

export default function AttentionSandbox() {
  const [tokens, setTokens] = useState<string[]>([
    "The",
    "animal",
    "did",
    "not",
    "cross",
    "the",
    "street",
    "because",
    "it",
    "was",
  ]);

  const [activeHead, setActiveHead] = useState<number>(0);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState<number>(8); // "it" in the default sentence

  // Generate vectors and attention matrix for the active state
  const vectors = generateTokenVectors(tokens);
  const currentToken = tokens[selectedTokenIdx] || tokens[0];
  const currentVec = vectors[selectedTokenIdx] || vectors[0];
  const { matrix } = computeAttentionMatrix(tokens, activeHead, 1.0);
  const activeAttnRow = matrix[selectedTokenIdx] || [];

  return (
    <div className="min-h-dvh bg-background text-foreground font-body antialiased">
      {/* Top Banner / System HUD */}
      <div className="border-b border-border bg-card/60 backdrop-blur-xs px-4 py-2 text-xs font-mono">
        <Container className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span className="text-muted-foreground">
              MODEL RUNTIME: <strong className="text-foreground">2D AttentionMap Toy v1.4</strong>
            </span>
            <span className="text-border">|</span>
            <span className="text-muted-foreground">
              HEAD: <strong className="text-foreground">H{activeHead}</strong> of 8
            </span>
            <span className="text-border">|</span>
            <span className="text-muted-foreground">
              TOKEN FOCUS: <strong className="text-foreground">&quot;{currentToken}&quot;</strong>
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link
              to="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              &larr; Architecture Explorer
            </Link>
            <Link
              to="/models"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Model Zoo &rarr;
            </Link>
          </div>
        </Container>
      </div>

      {/* Hero / Page Overview Header */}
      <section className="border-b border-border py-10 sm:py-14">
        <Container>
          <div className="max-w-3xl">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                INTERACTIVE LAB
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                Scaled Dot-Product &bull; Multi-Head &bull; LayerNorm
              </span>
            </div>
            <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Attention Sandbox
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Deconstruct the forward pass of a Transformer self-attention block in two dimensions. Input custom token sequences, vary softmax temperature, isolate 8 distinct attention heads, and trace residual vectors directly into layer normalization.
            </p>
          </div>

          {/* Quick Architecture Breadcrumbs */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono text-xs">
            <div className="flex items-center gap-3 rounded-ui border border-border bg-card p-3">
              <div className="rounded-ui bg-primary/10 p-2 text-primary">
                <Binary className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <div className="font-bold text-foreground">1. Q, K, V Projection</div>
                <div className="text-[11px] text-muted-foreground">Embedding linear mapping</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-ui border border-border bg-card p-3">
              <div className="rounded-ui bg-primary/10 p-2 text-primary">
                <Network className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <div className="font-bold text-foreground">2. Softmax(QK&supT;/&radic;d_k)</div>
                <div className="text-[11px] text-muted-foreground">Multi-head pairwise score</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-ui border border-border bg-card p-3">
              <div className="rounded-ui bg-primary/10 p-2 text-primary">
                <Cpu className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <div className="font-bold text-foreground">3. Add &amp; LayerNorm</div>
                <div className="text-[11px] text-muted-foreground">Residual stream convergence</div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Main Sandbox Interactive Stack */}
      <main className="py-10 space-y-12">
        <Container className="space-y-10">
          {/* Section 1: Token Sequence Input Bar */}
          <section aria-labelledby="section-token-input">
            <TokenSequenceInput
              tokens={tokens}
              onTokensChange={setTokens}
              selectedTokenIdx={selectedTokenIdx}
              onSelectToken={setSelectedTokenIdx}
            />
          </section>

          {/* Section 2: Multi-Head Attention Heatmap Grid */}
          <section aria-labelledby="section-heatmap-grid">
            <AttentionHeatmapGrid
              tokens={tokens}
              activeHead={activeHead}
              onSelectHead={setActiveHead}
              selectedTokenIdx={selectedTokenIdx}
              onSelectToken={setSelectedTokenIdx}
            />
          </section>

          {/* Section 3: Residual Connection and LayerNorm Signal Flow */}
          <section aria-labelledby="section-residual-tracer">
            <ResidualFlowTracer
              activeToken={currentToken}
              tokenIndex={selectedTokenIdx}
              qVec={currentVec.q}
              vVec={currentVec.v}
              attnWeights={activeAttnRow}
            />
          </section>

          {/* Bottom Next Navigation Card */}
          <div className="rounded-ui border border-border bg-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-foreground">
                Ready to inspect full parameter scales?
              </h3>
              <p className="text-xs text-muted-foreground">
                Compare these 2D toys with production GPT-4, Llama 3, and BERT base configurations.
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <Link
                to="/"
                className="inline-flex h-10 items-center justify-center rounded-ui border border-border px-4 font-semibold text-foreground hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none transition-colors"
              >
                2D Architecture Explorer
              </Link>
              <Link
                to="/models"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-ui bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none transition-opacity"
              >
                Explore Model Zoo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}
