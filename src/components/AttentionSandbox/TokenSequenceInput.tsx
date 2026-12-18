import { useState } from "react";
import { Badge } from "../ui/Badge";
import { Play, RotateCcw, Sparkles } from "lucide-react";
import { generateTokenVectors, TokenVector } from "./mathUtils";

interface TokenSequenceInputProps {
  tokens: string[];
  onTokensChange: (tokens: string[]) => void;
  selectedTokenIdx: number;
  onSelectToken: (idx: number) => void;
}

const PRESET_PROMPTS = [
  { label: "Pronoun Coreference", text: "The animal did not cross the street because it was too tired" },
  { label: "Syntactic Hierarchy", text: "Attention is all you need for sequence modeling" },
  { label: "Code Reasoning", text: "def forward ( x , mask ) : return out" },
  { label: "Semantic Polysemy", text: "The river bank holds gold from the financial bank" },
];

export function TokenSequenceInput({
  tokens,
  onTokensChange,
  selectedTokenIdx,
  onSelectToken,
}: TokenSequenceInputProps) {
  const [inputText, setInputText] = useState(tokens.join(" "));
  const [inputError, setInputError] = useState<string | null>(null);

  const vectors: TokenVector[] = generateTokenVectors(tokens);

  const handleApplyText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setInputError("Sequence cannot be empty. Please provide at least 2 tokens.");
      return;
    }
    const splitTokens = trimmed.split(/\s+/).slice(0, 10); // cap to 10 for clean blueprint visualization
    if (splitTokens.length < 2) {
      setInputError("Please provide at least 2 whitespace-separated tokens.");
      return;
    }
    setInputError(null);
    setInputText(splitTokens.join(" "));
    onTokensChange(splitTokens);
    if (selectedTokenIdx >= splitTokens.length) {
      onSelectToken(0);
    }
  };

  const handlePresetSelect = (presetText: string) => {
    handleApplyText(presetText);
  };

  const activeVector = vectors[selectedTokenIdx] || vectors[0];

  return (
    <div className="rounded-ui border border-border bg-card p-6 font-body text-card-foreground shadow-xs">
      {/* Title & Section Tag */}
      <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-heading text-xs tracking-wider text-muted-foreground uppercase">
              Phase 01 // Tokenization &amp; Projection
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              d_k = 4 &bull; n = {tokens.length}
            </Badge>
          </div>
          <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Token Sequence Input &amp; QKV Decomposition
          </h2>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-muted-foreground font-mono">Presets:</span>
          {PRESET_PROMPTS.map((preset) => (
            <button
              type="button"
              key={preset.label}
              onClick={() => handlePresetSelect(preset.text)}
              className="rounded-ui border border-border bg-background/50 px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Field Row */}
      <div className="mt-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleApplyText(inputText);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <label htmlFor="token-input" className="sr-only">
              Token sequence string
            </label>
            <input
              id="token-input"
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                if (inputError) setInputError(null);
              }}
              placeholder="e.g. Attention is all you need for sequence modeling…"
              className="h-11 w-full rounded-ui border border-border bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            />
            {inputError && (
              <p className="mt-1 text-xs text-red-400 font-mono" role="alert">
                {inputError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-2 rounded-ui bg-primary px-5 font-mono text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Project Vectors
          </button>
          <button
            type="button"
            onClick={() => handlePresetSelect(PRESET_PROMPTS[0].text)}
            className="flex h-11 items-center justify-center gap-1.5 rounded-ui border border-border bg-background/60 px-4 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </form>
      </div>

      {/* Token Chips Sequence */}
      <div className="mt-5">
        <span className="block font-mono text-[11px] text-muted-foreground uppercase">
          Parsed Tokens (Click to inspect vector projections):
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {tokens.map((token, idx) => {
            const isSelected = idx === selectedTokenIdx;
            return (
              <button
                type="button"
                key={`${token}-${idx}`}
                onClick={() => onSelectToken(idx)}
                className={`group flex items-center gap-2 rounded-ui border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none ${
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground font-bold shadow-xs"
                    : "border-border bg-background/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                <span className="text-[10px] text-muted-foreground/70">t_{idx}</span>
                <span>{token}</span>
                {isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* QKV Vector Inspection Card for Selected Token */}
      {activeVector && (
        <div className="mt-6 rounded-ui border border-border bg-background/50 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="font-heading text-sm font-semibold text-foreground">
                Projection Matrices for: <code className="text-primary">&quot;{activeVector.token}&quot;</code> (Index {activeVector.id})
              </span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              Q = X &times; W_Q &bull; K = X &times; W_K &bull; V = X &times; W_V
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 font-mono text-xs">
            {/* Query Vector */}
            <div className="rounded-ui border border-border/80 bg-background/60 p-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-foreground">Query (Q)</span>
                <Badge variant="outline" className="text-[10px]">
                  What token seeks
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Used to score compatibility against all keys in sequence.
              </p>
              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {activeVector.q.map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-ui border border-border bg-muted/30 px-2 py-1 text-center"
                  >
                    <span className="block text-[9px] text-muted-foreground">q_{i}</span>
                    <span className="font-semibold tabular-nums text-foreground">{val.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Vector */}
            <div className="rounded-ui border border-border/80 bg-background/60 p-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-foreground">Key (K)</span>
                <Badge variant="outline" className="text-[10px]">
                  Address / Filter
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Matched against query vectors via scaled dot-product.
              </p>
              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {activeVector.k.map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-ui border border-border bg-muted/30 px-2 py-1 text-center"
                  >
                    <span className="block text-[9px] text-muted-foreground">k_{i}</span>
                    <span className="font-semibold tabular-nums text-foreground">{val.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Value Vector */}
            <div className="rounded-ui border border-border/80 bg-background/60 p-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-foreground">Value (V)</span>
                <Badge variant="outline" className="text-[10px]">
                  Information Payload
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Scaled by attention probability and aggregated to output.
              </p>
              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {activeVector.v.map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-ui border border-border bg-muted/30 px-2 py-1 text-center"
                  >
                    <span className="block text-[9px] text-muted-foreground">v_{i}</span>
                    <span className="font-semibold tabular-nums text-foreground">{val.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
