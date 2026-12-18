import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Section, Container } from "../components/ui/Section"
import { Badge } from "../components/orza/badge"
import { Button } from "../components/orza/button"
import { SchematicCanvas, ModuleKey } from "../components/ArchitectureExplorer/SchematicCanvas"
import { InspectorDrawer } from "../components/ArchitectureExplorer/InspectorDrawer"
import { EncoderDecoderCompare } from "../components/ArchitectureExplorer/EncoderDecoderCompare"
import { FormulaCheatSheet } from "../components/ArchitectureExplorer/FormulaCheatSheet"
import { Cpu, ArrowRight, Activity, Terminal, Eye, SlidersHorizontal } from "lucide-react"

export default function ArchitectureExplorer() {
  const [activeModule, setActiveModule] = useState<ModuleKey>("multi-head-attention")
  const [selectedHead, setSelectedHead] = useState<number>(0)
  const [stepIndex, setStepIndex] = useState<number>(1)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)

  // Step sequence mapping
  const stepModules: ModuleKey[] = [
    "pos-encoding",
    "multi-head-attention",
    "add-norm-1",
    "feed-forward",
    "cross-attention",
    "linear-projection",
  ]

  // Forward pass step-by-step playback timer
  useEffect(() => {
    if (!isPlaying) return

    const timer = setInterval(() => {
      setStepIndex((prev) => {
        const next = (prev + 1) % stepModules.length
        setActiveModule(stepModules[next])
        return next
      })
    }, 2400)

    return () => clearInterval(timer)
  }, [isPlaying, stepModules])

  const handleSelectModule = (mod: ModuleKey) => {
    setActiveModule(mod)
    const foundIdx = stepModules.indexOf(mod)
    if (foundIdx !== -1) {
      setStepIndex(foundIdx)
    }
  }

  const handleStepChange = (idx: number) => {
    setStepIndex(idx)
    setActiveModule(stepModules[idx])
  }

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev)
  }

  const handleReset = () => {
    setIsPlaying(false)
    setStepIndex(0)
    setActiveModule(stepModules[0])
  }

  return (
    <div className="min-h-dvh bg-background text-foreground font-body">
      {/* Editorial Header Bar */}
      <section className="border-b border-border bg-card/40 backdrop-blur-md pt-8 pb-10 sm:pt-12 sm:pb-14">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs border-primary/40 text-primary">
                  ATTENTIONMAP 2D // VOL. 01
                </Badge>
                <span className="text-xs font-mono text-muted-foreground">
                  Vaswani et al. Architecture Spec
                </span>
              </div>
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
                Transformer 2D Architecture Explorer
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl font-mono">
                Interactive two-dimensional blueprint tracing tensor dimensions, multi-head QKV projections, causal masks, and forward-pass dataflow from token inputs to vocabulary logits.
              </p>
            </div>

            {/* Quick Link Navigation Actions */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/sandbox"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-ui border border-border bg-card font-mono text-xs hover:border-primary transition-colors focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Eye className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Attention Sandbox
              </Link>
              <Link
                to="/models"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-ui border border-border bg-card font-mono text-xs hover:border-primary transition-colors focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Cpu className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Model Zoo
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* SECTION 1: Interactive 2D Block Diagram Hero */}
      <Section className="py-8 sm:py-12 border-b border-border/80">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-primary font-mono text-xs uppercase tracking-wider font-semibold">
                <Activity className="h-4 w-4" aria-hidden="true" />
                Section 01 // Schematic Canvas
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold mt-1">
                Forward Pass 2D Execution Graph
              </h2>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
              <span>Click any block to inspect internal matrix algebra</span>
            </div>
          </div>

          <SchematicCanvas
            activeModule={activeModule}
            onSelectModule={handleSelectModule}
            stepIndex={stepIndex}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onReset={handleReset}
            onStepChange={handleStepChange}
            selectedHead={selectedHead}
          />

          {/* SECTION 2: Deep-dive Component Inspector with live matrix multiplication */}
          <InspectorDrawer
            activeModule={activeModule}
            selectedHead={selectedHead}
            onSelectHead={setSelectedHead}
          />
        </div>
      </Section>

      {/* SECTION 3: Encoder vs Decoder Side-by-Side Comparison */}
      <Section className="py-12 sm:py-16 border-b border-border/80 bg-muted/10">
        <EncoderDecoderCompare />
      </Section>

      {/* SECTION 4: Mathematical Formula Cheat-Sheet */}
      <Section className="py-12 sm:py-16">
        <FormulaCheatSheet
          activeModule={activeModule}
          onSelectModule={handleSelectModule}
        />
      </Section>

      {/* Call to Next Exploration */}
      <Section className="py-12 border-t border-border bg-card/60">
        <div className="rounded-ui border border-border bg-background p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <Badge variant="outline" className="font-mono text-xs text-primary border-primary/50">
              NEXT DESTINATION
            </Badge>
            <h3 className="font-heading text-2xl font-bold">
              Ready to experiment with raw sentences?
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Open the Attention Sandbox to type custom text prompts, visualize query-key attention heatmaps live across all 8 attention heads, and inspect layer-by-layer activations.
            </p>
          </div>

          <Link
            to="/sandbox"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-ui bg-primary text-primary-foreground font-mono text-xs font-semibold hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-ring shrink-0"
          >
            Launch Attention Sandbox
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>
    </div>
  )
}
