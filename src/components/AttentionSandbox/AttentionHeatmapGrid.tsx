import { useState } from "react";
import { Slider } from "../orza/slider";
import { Badge } from "../ui/Badge";
import { computeAttentionMatrix } from "./mathUtils";
import { Eye, Layers, Sparkles, Thermometer } from "lucide-react";

interface AttentionHeatmapGridProps {
  tokens: string[];
  activeHead: number;
  onSelectHead: (head: number) => void;
  selectedTokenIdx: number;
  onSelectToken: (idx: number) => void;
}

const HEAD_METADATA = [
  { index: 0, title: "Head 0", desc: "Local context / Prev token", focus: "Positional -1" },
  { index: 1, title: "Head 1", desc: "Self-referential / Identity", focus: "Identity matrix" },
  { index: 2, title: "Head 2", desc: "Sequence anchor / Root [BOS]", focus: "First token" },
  { index: 3, title: "Head 3", desc: "Lexical & morphological binding", focus: "Exact matching" },
  { index: 4, title: "Head 4", desc: "Boundary bridging / Long distance", focus: "Head & Tail" },
  { index: 5, title: "Head 5", desc: "Lookahead anticipator", focus: "Positional +1" },
  { index: 6, title: "Head 6", desc: "Alternating rhythm parity", focus: "Step modulo" },
  { index: 7, title: "Head 7", desc: "Diffuse global background", focus: "Uniform entropy" },
];

export function AttentionHeatmapGrid({
  tokens,
  activeHead,
  onSelectHead,
  selectedTokenIdx,
  onSelectToken,
}: AttentionHeatmapGridProps) {
  const [temperature, setTemperature] = useState<number>(1.0);
  const [hoveredCell, setHoveredCell] = useState<{ q: number; k: number } | null>(null);

  const { matrix, rawScores } = computeAttentionMatrix(tokens, activeHead, temperature);

  return (
    <div className="rounded-ui border border-border bg-card p-6 font-body text-card-foreground">
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-heading text-xs tracking-wider text-muted-foreground uppercase">
              Phase 02 // Parallel Multi-Head Projections
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              8 Heads &times; d_k (64)
            </Badge>
          </div>
          <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Multi-Head Attention Heatmap &amp; Softmax Distribution
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground">
            Each attention head projects queries and keys into a distinct subspace to isolate different grammatical and semantic structures. Select a head to inspect its pattern.
          </p>
        </div>

        {/* Temperature slider control */}
        <div className="flex flex-col gap-1.5 rounded-ui border border-border bg-background/60 p-3 sm:w-72">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Thermometer className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Softmax Temp (&tau;)
            </span>
            <span className="font-bold tabular-nums text-foreground">
              {temperature.toFixed(2)}x
            </span>
          </div>
          <Slider
            min={0.2}
            max={3.0}
            step={0.1}
            value={temperature}
            onChange={(val: number) => setTemperature(val)}
            className="w-full"
            aria-label="Softmax temperature parameter"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
            <span>0.2 (Argmax peak)</span>
            <span>1.0 (Standard)</span>
            <span>3.0 (Uniform)</span>
          </div>
        </div>
      </div>

      {/* Head Selector Tabs */}
      <div className="mt-5">
        <label className="mb-2 block font-mono text-[11px] text-muted-foreground uppercase">
          Select Active Attention Head:
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {HEAD_METADATA.map((head) => {
            const isSelected = activeHead === head.index;
            return (
              <button
                type="button"
                key={head.index}
                onClick={() => onSelectHead(head.index)}
                className={`flex flex-col rounded-ui border p-2 text-left font-mono transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none ${
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-background/50 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{head.title}</span>
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  )}
                </div>
                <span className="mt-1 line-clamp-1 text-[10px] text-muted-foreground">
                  {head.focus}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Heatmap Visualization Area */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Heatmap Matrix Table */}
        <div className="lg:col-span-8">
          <div className="rounded-ui border border-border bg-background/40 p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-mono text-muted-foreground">
              <span>
                Y-Axis: Query (Q) &darr; &nbsp;|&nbsp; X-Axis: Key (K) &rarr;
              </span>
              <span className="text-[11px]">
                Click row to inspect query token
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs">
                <thead>
                  <tr>
                    <th scope="col" className="p-2 text-left text-[11px] text-muted-foreground">
                      Q \ K
                    </th>
                    {tokens.map((tok, j) => (
                      <th
                        key={j}
                        scope="col"
                        className="max-w-[70px] truncate p-2 text-center text-xs font-semibold text-foreground"
                        title={tok}
                      >
                        {tok}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((qTok, i) => {
                    const isSelectedQuery = selectedTokenIdx === i;
                    return (
                      <tr
                        key={i}
                        className={`transition-colors ${
                          isSelectedQuery ? "bg-primary/10" : "hover:bg-muted/30"
                        }`}
                      >
                        <th
                          scope="row"
                          onClick={() => onSelectToken(i)}
                          className="cursor-pointer whitespace-nowrap p-2 text-left font-bold text-foreground transition-colors hover:text-primary"
                        >
                          <span className="mr-1 text-[10px] text-muted-foreground">[{i}]</span>
                          {qTok}
                        </th>
                        {tokens.map((kTok, j) => {
                          const weight = matrix[i]?.[j] ?? 0;
                          const raw = rawScores[i]?.[j] ?? 0;
                          const isHovered = hoveredCell?.q === i && hoveredCell?.k === j;

                          // Heatmap intensity calculation using primary token opacity
                          const opacity = Math.min(1, Math.max(0.08, weight * 1.15));

                          return (
                            <td
                              key={j}
                              onMouseEnter={() => setHoveredCell({ q: i, k: j })}
                              onMouseLeave={() => setHoveredCell(null)}
                              onClick={() => onSelectToken(i)}
                              className="cursor-pointer p-1 text-center"
                            >
                              <div
                                style={{
                                  backgroundColor: `color-mix(in srgb, var(--primary) ${Math.round(
                                    opacity * 100
                                  )}%, transparent)`,
                                }}
                                className={`flex h-11 min-w-[50px] flex-col items-center justify-center rounded-ui border transition-transform ${
                                  isHovered
                                    ? "scale-105 border-foreground font-bold shadow-sm"
                                    : "border-border/40 hover:border-border"
                                }`}
                              >
                                <span className="text-[11px] tabular-nums font-semibold text-foreground">
                                  {weight.toFixed(2)}
                                </span>
                                <span className="text-[9px] tabular-nums text-muted-foreground">
                                  {raw > 0 ? `+${raw.toFixed(1)}` : raw.toFixed(1)}
                                </span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Color Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-between border-t border-border pt-3 text-[11px] font-mono text-muted-foreground">
              <div className="flex items-center gap-2">
                <span>Weight Scale:</span>
                <div className="flex h-3 w-32 rounded-ui border border-border bg-gradient-to-r from-transparent via-primary/40 to-primary" />
                <span>0.0 &rarr; 1.0</span>
              </div>
              <div>Top number: Softmax weight &bull; Bottom number: Raw QK&supT;/&radic;d_k</div>
            </div>
          </div>
        </div>

        {/* Dynamic Head Detail & Inspection Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-ui border border-border bg-background/60 p-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 className="font-heading text-sm font-bold text-foreground">
                  Head {activeHead}: {HEAD_METADATA[activeHead]?.desc}
                </h3>
              </div>
              <Badge variant="secondary" className="font-mono text-[10px]">
                Active
              </Badge>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              In trained Transformers, this attention head specializes in:{" "}
              <strong className="text-foreground">{HEAD_METADATA[activeHead]?.focus}</strong>. When a query computes inner products against the keys, high alignment indicates semantic affinity.
            </p>

            {hoveredCell ? (
              <div className="mt-4 rounded-ui border border-primary/40 bg-primary/5 p-3 font-mono text-xs">
                <div className="flex items-center justify-between text-foreground">
                  <span className="font-bold">Cell Inspection</span>
                  <span className="text-[10px] text-muted-foreground">
                    [{hoveredCell.q}, {hoveredCell.k}]
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Query Token:</span>
                    <span className="text-foreground font-semibold">
                      &quot;{tokens[hoveredCell.q]}&quot;
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Key Token:</span>
                    <span className="text-foreground font-semibold">
                      &quot;{tokens[hoveredCell.k]}&quot;
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Scaled Dot Score:</span>
                    <span className="tabular-nums text-foreground">
                      {rawScores[hoveredCell.q]?.[hoveredCell.k]?.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1">
                    <span className="text-muted-foreground">Softmax Prob A_ij:</span>
                    <span className="font-bold tabular-nums text-primary">
                      {matrix[hoveredCell.q]?.[hoveredCell.k]?.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 rounded-ui border border-dashed border-border p-3 text-xs text-muted-foreground">
                <Eye className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>Hover over any matrix cell above to trace its exact scalar product.</span>
              </div>
            )}
          </div>

          {/* Attention Output Distribution for current selected Query */}
          <div className="rounded-ui border border-border bg-background/60 p-4">
            <h4 className="font-heading text-xs font-semibold text-muted-foreground uppercase">
              Current Focus: Query &quot;{tokens[selectedTokenIdx]}&quot; (pos {selectedTokenIdx})
            </h4>
            <div className="mt-3 space-y-2 font-mono text-xs">
              {tokens.map((kTok, j) => {
                const w = matrix[selectedTokenIdx]?.[j] ?? 0;
                return (
                  <div key={j} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">
                        &rarr; {kTok}
                      </span>
                      <span className="font-bold tabular-nums text-foreground">
                        {(w * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/40">
                      <div
                        className="h-full bg-primary transition-transform duration-200"
                        style={{ width: `${w * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
