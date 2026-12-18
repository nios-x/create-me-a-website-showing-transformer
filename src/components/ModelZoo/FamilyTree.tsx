import { Cpu, Eye, BookOpen, Layers, ArrowUpRight } from "lucide-react"
import { Badge } from "../orza/badge"
import { Button } from "../orza/button"
import type { ModelArchitectureId, ModelSpec } from "../../types/transformer-zoo"

interface FamilyTreeProps {
  models: ModelSpec[]
  selectedModel: ModelSpec
  onSelectModel: (model: ModelSpec) => void
  onCompareWith: (modelId: ModelArchitectureId) => void
  diffModelId: ModelArchitectureId
}

export function FamilyTree({
  models,
  selectedModel,
  onSelectModel,
  onCompareWith,
  diffModelId,
}: FamilyTreeProps) {
  const getIcon = (id: ModelArchitectureId) => {
    switch (id) {
      case "vaswani":
        return <Layers className="h-4 w-4" aria-hidden="true" />
      case "bert":
        return <BookOpen className="h-4 w-4" aria-hidden="true" />
      case "gpt":
        return <Cpu className="h-4 w-4" aria-hidden="true" />
      case "vit":
        return <Eye className="h-4 w-4" aria-hidden="true" />
    }
  }

  return (
    <div className="border border-border/80 bg-card/60 p-5 rounded-ui backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/60">
        <div>
          <span className="font-heading text-xs tracking-wider uppercase text-muted-foreground">
            Section 01 // Taxonomy Tree
          </span>
          <h2 className="text-xl sm:text-2xl font-heading font-semibold text-foreground tracking-tight">
            Canonical Transformer Lineage
          </h2>
        </div>
        <p className="text-xs text-muted-foreground max-w-sm">
          Select primary architecture to inspect topology, tensor transformations, and layer compositions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        {models.map((model) => {
          const isSelected = selectedModel.id === model.id
          const isComparing = diffModelId === model.id

          return (
            <button
              type="button"
              key={model.id}
              onClick={() => onSelectModel(model)}
              className={`group relative text-left p-4 rounded-ui border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                  ? "bg-accent/15 border-accent text-foreground shadow-sm"
                  : "bg-background/40 hover:bg-muted/40 border-border text-foreground"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                  {getIcon(model.id)}
                  <span>{model.year}</span>
                </span>
                <Badge variant={isSelected ? "flare" : "outline"} className="text-[11px] font-mono">
                  {model.paradigm}
                </Badge>
              </div>

              <h3 className="font-heading text-lg font-semibold tracking-tight text-foreground group-hover:text-accent transition-colors">
                {model.name}
              </h3>
              <p className="font-mono text-xs text-muted-foreground mt-0.5 mb-3">
                {model.codeName}
              </p>

              <p className="text-xs text-muted-foreground/90 line-clamp-2 leading-relaxed mb-4">
                {model.summary}
              </p>

              <div className="pt-3 border-t border-border/50 flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted-foreground">
                  d_model: {model.defaultHidden}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant={isComparing ? "primary" : "ghost"}
                    size="sm"
                    className="h-7 text-xs px-2"
                    onClick={(e) => {
                      e.stopPropagation()
                      onCompareWith(model.id)
                    }}
                  >
                    {isComparing ? "Diff Target" : "Diff Vs"}
                  </Button>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Blueprint visual ribbon */}
      <div className="mt-5 p-3 rounded-ui bg-muted/20 border border-border/40 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          <span>Active Focus: <strong className="text-foreground">{selectedModel.name}</strong></span>
          <span className="text-border">|</span>
          <span>Diff Benchmark: <strong className="text-foreground">{models.find(m => m.id === diffModelId)?.name}</strong></span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>Source: {selectedModel.paperCitation}</span>
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
