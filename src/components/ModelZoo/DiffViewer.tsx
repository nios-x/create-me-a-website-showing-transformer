import { GitCompare, Sparkles as ShieldAlert, Sparkles, Box, Workflow, Network } from "lucide-react"
import { Badge } from "../orza/badge"
import type { ModelSpec } from "../../types/transformer-zoo"

interface DiffViewerProps {
  modelA: ModelSpec
  modelB: ModelSpec
}

export function DiffViewer({ modelA, modelB }: DiffViewerProps) {
  const diffAspects = [
    {
      title: "Self-Attention Masking",
      desc: "Dictates receptive field connectivity and causal visibility across sequence tokens",
      valA: modelA.maskingType,
      valB: modelB.maskingType,
      different: modelA.maskingType !== modelB.maskingType,
    },
    {
      title: "Position Encodings",
      desc: "Mathematical representation encoding sequence ordering without recurrence",
      valA: modelA.positionalEmbedding,
      valB: modelB.positionalEmbedding,
      different: modelA.positionalEmbedding !== modelB.positionalEmbedding,
    },
    {
      title: "FFN Expansion Multiplier",
      desc: "Hidden dimension scaling factor in point-wise feedforward blocks (typically 4×)",
      valA: `${modelA.feedForwardRatio}× (hidden * ${modelA.feedForwardRatio})`,
      valB: `${modelB.feedForwardRatio}× (hidden * ${modelB.feedForwardRatio})`,
      different: modelA.feedForwardRatio !== modelB.feedForwardRatio,
    },
    {
      title: "Normalization Topography",
      desc: "Placement relative to residual connections (Pre-LN stabilizes gradients in deep scales)",
      valA: modelA.normPlacement,
      valB: modelB.normPlacement,
      different: modelA.normPlacement !== modelB.normPlacement,
    },
    {
      title: "Non-Linear Activation",
      desc: "Activation function inside point-wise MLP channels",
      valA: modelA.activation,
      valB: modelB.activation,
      different: modelA.activation !== modelB.activation,
    },
    {
      title: "Input Tokenization Format",
      desc: "Native token discretization before projection into vector dimension",
      valA: modelA.inputRepresentation,
      valB: modelB.inputRepresentation,
      different: modelA.inputRepresentation !== modelB.inputRepresentation,
    },
  ]

  return (
    <div className="border border-border/80 bg-card/60 p-5 rounded-ui backdrop-blur-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/60">
        <div>
          <span className="font-heading text-xs tracking-wider uppercase text-muted-foreground">
            Section 02 // Structural Contrast
          </span>
          <h2 className="text-xl sm:text-2xl font-heading font-semibold text-foreground tracking-tight flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-accent" aria-hidden="true" />
            Architectural Diff: {modelA.codeName} vs {modelB.codeName}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <Badge variant="outline" className="text-xs">Left: {modelA.name}</Badge>
          <span className="text-muted-foreground">vs</span>
          <Badge variant="flare" className="text-xs">Right: {modelB.name}</Badge>
        </div>
      </div>

      {/* Side-by-side 2D schematic towers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model A Tower */}
        <div className="p-4 rounded-ui bg-background/50 border border-border">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/70">
            <div>
              <span className="font-mono text-xs uppercase text-accent">Arch A</span>
              <h3 className="font-heading font-semibold text-foreground">{modelA.name}</h3>
            </div>
            <Badge variant="outline" className="font-mono text-xs">{modelA.paradigm}</Badge>
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div className="p-2.5 rounded bg-muted/30 border border-border/40 flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Box className="h-3.5 w-3.5 text-accent" /> Input Tensor:
              </span>
              <span className="text-foreground truncate max-w-[180px]">{modelA.inputRepresentation}</span>
            </div>

            {/* Block stack visual representation */}
            <div className="p-3 my-2 rounded border border-dashed border-border/80 bg-background/30 space-y-1.5">
              <div className="text-[11px] text-muted-foreground uppercase font-bold tracking-wider mb-1 flex items-center justify-between">
                <span>Core Repeated Block</span>
                <span className="text-accent">{modelA.normPlacement}</span>
              </div>
              {modelA.blockBlueprint.stack.map((step, idx) => (
                <div
                  key={idx}
                  className="px-2.5 py-1.5 rounded bg-muted/40 border border-border/50 text-[11px] flex items-center justify-between"
                >
                  <span className="text-foreground flex items-center gap-1.5">
                    <Workflow className="h-3 w-3 text-muted-foreground" /> {step}
                  </span>
                  <span className="text-[10px] text-muted-foreground">Layer norm + res</span>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded bg-muted/30 border border-border/40 flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5 text-accent" /> Receptive Mask:
              </span>
              <span className="text-accent">{modelA.maskingType}</span>
            </div>
          </div>
        </div>

        {/* Model B Tower */}
        <div className="p-4 rounded-ui bg-background/50 border border-border">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/70">
            <div>
              <span className="font-mono text-xs uppercase text-accent">Arch B</span>
              <h3 className="font-heading font-semibold text-foreground">{modelB.name}</h3>
            </div>
            <Badge variant="flare" className="font-mono text-xs">{modelB.paradigm}</Badge>
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div className="p-2.5 rounded bg-muted/30 border border-border/40 flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Box className="h-3.5 w-3.5 text-accent" /> Input Tensor:
              </span>
              <span className="text-foreground truncate max-w-[180px]">{modelB.inputRepresentation}</span>
            </div>

            {/* Block stack visual representation */}
            <div className="p-3 my-2 rounded border border-dashed border-border/80 bg-background/30 space-y-1.5">
              <div className="text-[11px] text-muted-foreground uppercase font-bold tracking-wider mb-1 flex items-center justify-between">
                <span>Core Repeated Block</span>
                <span className="text-accent">{modelB.normPlacement}</span>
              </div>
              {modelB.blockBlueprint.stack.map((step, idx) => (
                <div
                  key={idx}
                  className="px-2.5 py-1.5 rounded bg-muted/40 border border-border/50 text-[11px] flex items-center justify-between"
                >
                  <span className="text-foreground flex items-center gap-1.5">
                    <Workflow className="h-3 w-3 text-muted-foreground" /> {step}
                  </span>
                  <span className="text-[10px] text-muted-foreground">Layer norm + res</span>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded bg-muted/30 border border-border/40 flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5 text-accent" /> Receptive Mask:
              </span>
              <span className="text-accent">{modelB.maskingType}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Granular Diff matrix table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs border-collapse border border-border">
          <thead>
            <tr className="bg-muted/40 border-b border-border">
              <th scope="col" className="p-3 font-heading font-semibold text-foreground">
                Architectural Dimension
              </th>
              <th scope="col" className="p-3 font-semibold text-foreground">
                {modelA.name} ({modelA.codeName})
              </th>
              <th scope="col" className="p-3 font-semibold text-foreground">
                {modelB.name} ({modelB.codeName})
              </th>
              <th scope="col" className="p-3 font-semibold text-accent text-right">
                Variance Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {diffAspects.map((aspect) => (
              <tr
                key={aspect.title}
                className={aspect.different ? "bg-accent/5" : "hover:bg-muted/20"}
              >
                <td className="p-3 text-foreground">
                  <div className="font-semibold">{aspect.title}</div>
                  <div className="text-[11px] text-muted-foreground font-sans">{aspect.desc}</div>
                </td>
                <td className="p-3 text-muted-foreground">
                  <span className={aspect.different ? "text-foreground font-medium" : ""}>
                    {aspect.valA}
                  </span>
                </td>
                <td className="p-3 text-muted-foreground">
                  <span className={aspect.different ? "text-foreground font-medium" : ""}>
                    {aspect.valB}
                  </span>
                </td>
                <td className="p-3 text-right">
                  {aspect.different ? (
                    <Badge variant="warning" className="text-[10px]">Divergent</Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px]">Identical</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
