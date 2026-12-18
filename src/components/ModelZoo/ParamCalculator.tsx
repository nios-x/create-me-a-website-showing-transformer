import { useState } from "react"
import { Calculator, HardDrive, Cpu, Sparkles as Sliders, Info, Zap } from "lucide-react"
import { Badge } from "../orza/badge"
import { Button } from "../orza/button"
import type { ModelSpec } from "../../types/transformer-zoo"

interface ParamCalculatorProps {
  currentModel: ModelSpec
}

export function ParamCalculator({ currentModel }: ParamCalculatorProps) {
  const [layers, setLayers] = useState<number>(currentModel.defaultLayers)
  const [hiddenDim, setHiddenDim] = useState<number>(currentModel.defaultHidden)
  const [heads, setHeads] = useState<number>(currentModel.defaultHeads)
  const [vocabSize, setVocabSize] = useState<number>(currentModel.defaultVocabOrPatches)
  const [ffnRatio, setFfnRatio] = useState<number>(currentModel.feedForwardRatio)

  // Preset load handler
  const loadPreset = (l: number, h: number, nh: number, v: number, f: number) => {
    setLayers(l)
    setHiddenDim(h)
    setHeads(nh)
    setVocabSize(v)
    setFfnRatio(f)
  }

  // Parameter calculation formulas (Transformer Standard)
  // 1. Word / Patch Embedding: Vocab * d_model
  const embeddingParams = vocabSize * hiddenDim

  // 2. Positional Embedding:
  // For learned absolute it is max_seq * d_model (approximate with 2048 * hidden)
  const posParams = 2048 * hiddenDim

  // 3. Multi-Head Attention per layer:
  // W_q, W_k, W_v = 3 * (d_model * d_model + d_model)
  // W_o = d_model * d_model + d_model
  const mhaParamsPerLayer = 4 * (hiddenDim * hiddenDim) + 4 * hiddenDim

  // 4. Feed Forward Network per layer:
  // W_1 = d_model * (hiddenDim * ffnRatio) + (hiddenDim * ffnRatio)
  // W_2 = (hiddenDim * ffnRatio) * d_model + d_model
  const ffnHidden = hiddenDim * ffnRatio
  const ffnParamsPerLayer = 2 * (hiddenDim * ffnHidden) + ffnHidden + hiddenDim

  // 5. LayerNorms per layer (2 LNs in standard decoder / encoder, each has gamma & beta = 2 * d_model)
  const normParamsPerLayer = 4 * hiddenDim

  // Total per block
  const blockParams = mhaParamsPerLayer + ffnParamsPerLayer + normParamsPerLayer
  const totalLayersParams = layers * blockParams

  // Total weights
  const totalParams = embeddingParams + posParams + totalLayersParams

  // Memory footprints (FP32 = 4 bytes, FP16/BF16 = 2 bytes, INT8 = 1 byte, INT4 = 0.5 bytes)
  const memFp32MB = (totalParams * 4) / (1024 * 1024)
  const memFp16MB = (totalParams * 2) / (1024 * 1024)
  const memInt8MB = (totalParams * 1) / (1024 * 1024)
  const memInt4MB = (totalParams * 0.5) / (1024 * 1024)

  const headDim = Math.round(hiddenDim / heads)

  return (
    <div className="border border-border/80 bg-card/60 p-5 rounded-ui backdrop-blur-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/60">
        <div>
          <span className="font-heading text-xs tracking-wider uppercase text-muted-foreground">
            Section 03 // Compute & Capacity Estimator
          </span>
          <h2 className="text-xl sm:text-2xl font-heading font-semibold text-foreground tracking-tight flex items-center gap-2">
            <Calculator className="h-5 w-5 text-accent" aria-hidden="true" />
            Layer Stack & Tensor Parameter Counter
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground font-mono">Quick Preset:</span>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2 font-mono"
            onClick={() => loadPreset(12, 768, 12, 30522, 4)}
          >
            Base (110M)
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2 font-mono"
            onClick={() => loadPreset(24, 1024, 16, 50257, 4)}
          >
            Large (340M)
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2 font-mono"
            onClick={() => loadPreset(32, 4096, 32, 32000, 4)}
          >
            7B Class
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders / Inputs Configuration */}
        <div className="lg:col-span-6 space-y-5">
          <div className="p-4 rounded-ui bg-background/50 border border-border space-y-4">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="input-layers" className="font-heading font-semibold text-foreground">
                Stack Depth (Number of Layers): <span className="font-mono text-accent">{layers}</span>
              </label>
              <span className="text-muted-foreground font-mono">L = {layers}</span>
            </div>
            <input
              id="input-layers"
              type="range"
              min={1}
              max={64}
              value={layers}
              onChange={(e) => setLayers(Number(e.target.value))}
              className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
              <span>1 layer</span>
              <span>12 (Base)</span>
              <span>24 (Large)</span>
              <span>64 (Ultra)</span>
            </div>
          </div>

          <div className="p-4 rounded-ui bg-background/50 border border-border space-y-4">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="input-hidden" className="font-heading font-semibold text-foreground">
                Hidden Dimension (<code className="font-mono text-accent">d_model</code>): <span className="font-mono text-accent">{hiddenDim}</span>
              </label>
              <span className="text-muted-foreground font-mono">d_k = {headDim}</span>
            </div>
            <input
              id="input-hidden"
              type="range"
              min={128}
              max={8192}
              step={64}
              value={hiddenDim}
              onChange={(e) => setHiddenDim(Number(e.target.value))}
              className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
              <span>512 (Vaswani)</span>
              <span>768 (BERT-base)</span>
              <span>1024</span>
              <span>4096</span>
              <span>8192</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-ui bg-background/50 border border-border space-y-2">
              <label htmlFor="input-heads" className="font-heading font-semibold text-xs text-foreground block">
                Attention Heads (h)
              </label>
              <input
                id="input-heads"
                type="number"
                min={1}
                max={64}
                value={heads}
                onChange={(e) => setHeads(Math.max(1, Number(e.target.value)))}
                className="w-full h-9 rounded bg-muted/30 border border-border px-3 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <span className="text-[11px] text-muted-foreground font-mono">
                Head dim = {headDim} d_k
              </span>
            </div>

            <div className="p-4 rounded-ui bg-background/50 border border-border space-y-2">
              <label htmlFor="input-vocab" className="font-heading font-semibold text-xs text-foreground block">
                Vocabulary / Tokens (V)
              </label>
              <input
                id="input-vocab"
                type="number"
                min={512}
                max={256000}
                step={1000}
                value={vocabSize}
                onChange={(e) => setVocabSize(Math.max(512, Number(e.target.value)))}
                className="w-full h-9 rounded bg-muted/30 border border-border px-3 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <span className="text-[11px] text-muted-foreground font-mono">
                Tokens / Patch slots
              </span>
            </div>
          </div>

          <div className="p-4 rounded-ui bg-background/50 border border-border space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="input-ffn" className="font-heading font-semibold text-foreground">
                Feedforward Expansion Multiplier: <span className="font-mono text-accent">{ffnRatio}x</span>
              </label>
              <span className="text-muted-foreground font-mono">FFN Dim: {ffnHidden}</span>
            </div>
            <input
              id="input-ffn"
              type="range"
              min={2}
              max={8}
              step={1}
              value={ffnRatio}
              onChange={(e) => setFfnRatio(Number(e.target.value))}
              className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Breakdown readout and stats */}
        <div className="lg:col-span-6 space-y-5">
          <div className="p-5 rounded-ui bg-muted/30 border border-accent/40 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-accent" /> Total Active Parameters
              </span>
              <Badge variant="flare" className="font-mono text-xs">
                {(totalParams / 1e6).toFixed(2)} M Params
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded bg-background/50 border border-border">
                <span className="text-[11px] font-mono text-muted-foreground block">Exact Count</span>
                <span className="text-lg font-mono font-semibold text-foreground tabular-nums">
                  {totalParams.toLocaleString()}
                </span>
              </div>
              <div className="p-3 rounded bg-background/50 border border-border">
                <span className="text-[11px] font-mono text-muted-foreground block">Layer Weight Ratio</span>
                <span className="text-lg font-mono font-semibold text-accent tabular-nums">
                  {((totalLayersParams / totalParams) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Parameter Distribution breakdown */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-mono font-semibold text-foreground flex items-center justify-between">
                <span>Sub-module Parameter Allocation:</span>
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Embedding Matrix:</span>
                  <span className="text-foreground tabular-nums">
                    {(embeddingParams / 1e6).toFixed(2)}M ({((embeddingParams / totalParams) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-muted-foreground h-full"
                    style={{ width: `${Math.min(100, (embeddingParams / totalParams) * 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-muted-foreground pt-1">
                  <span>MHA (Q, K, V, O projections):</span>
                  <span className="text-foreground tabular-nums">
                    {((layers * mhaParamsPerLayer) / 1e6).toFixed(2)}M ({(((layers * mhaParamsPerLayer) / totalParams) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-accent h-full"
                    style={{ width: `${Math.min(100, ((layers * mhaParamsPerLayer) / totalParams) * 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-muted-foreground pt-1">
                  <span>Feedforward (Dense Expansion):</span>
                  <span className="text-foreground tabular-nums">
                    {((layers * ffnParamsPerLayer) / 1e6).toFixed(2)}M ({(((layers * ffnParamsPerLayer) / totalParams) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full"
                    style={{ width: `${Math.min(100, ((layers * ffnParamsPerLayer) / totalParams) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* VRAM Memory footprint estimation table */}
          <div className="p-4 rounded-ui bg-background/50 border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <HardDrive className="h-4 w-4 text-accent" /> GPU VRAM Footprint (Static Weights Only)
              </span>
              <span className="text-[11px] font-mono text-muted-foreground">Excludes KV-cache</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs text-center">
              <div className="p-2.5 rounded bg-muted/40 border border-border">
                <span className="text-[10px] text-muted-foreground block">FP32 (32-bit)</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {memFp32MB > 1024 ? `${(memFp32MB / 1024).toFixed(2)} GB` : `${memFp32MB.toFixed(0)} MB`}
                </span>
              </div>
              <div className="p-2.5 rounded bg-muted/40 border border-border">
                <span className="text-[10px] text-muted-foreground block">FP16 / BF16</span>
                <span className="font-semibold text-accent tabular-nums">
                  {memFp16MB > 1024 ? `${(memFp16MB / 1024).toFixed(2)} GB` : `${memFp16MB.toFixed(0)} MB`}
                </span>
              </div>
              <div className="p-2.5 rounded bg-muted/40 border border-border">
                <span className="text-[10px] text-muted-foreground block">INT8 Quant</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {memInt8MB > 1024 ? `${(memInt8MB / 1024).toFixed(2)} GB` : `${memInt8MB.toFixed(0)} MB`}
                </span>
              </div>
              <div className="p-2.5 rounded bg-muted/40 border border-border">
                <span className="text-[10px] text-muted-foreground block">INT4 / GPTQ</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {memInt4MB > 1024 ? `${(memInt4MB / 1024).toFixed(2)} GB` : `${memInt4MB.toFixed(0)} MB`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
