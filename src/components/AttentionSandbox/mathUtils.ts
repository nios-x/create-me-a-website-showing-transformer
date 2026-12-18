export interface TokenVector {
  token: string;
  id: number;
  q: number[];
  k: number[];
  v: number[];
}

export interface AttentionHeadData {
  headIndex: number;
  name: string;
  specialization: string;
  matrix: number[][]; // [query_idx][key_idx] -> softmax score
  rawScores: number[][];
}

// Deterministic pseudo-hash for reproducible toy representations
export function pseudoHash(str: string, seed: number): number {
  let h = seed;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(31, h) + str.charCodeAt(i) | 0;
  }
  return (Math.sin(h) * 10000) % 1;
}

export function generateTokenVectors(tokens: string[], dK: number = 4): TokenVector[] {
  return tokens.map((token, idx) => {
    const q: number[] = [];
    const k: number[] = [];
    const v: number[] = [];
    for (let d = 0; d < dK; d++) {
      const baseSeed = idx * 17 + d * 31;
      q.push(Number((pseudoHash(token + "-q", baseSeed)).toFixed(3)));
      k.push(Number((pseudoHash(token + "-k", baseSeed + 13)).toFixed(3)));
      v.push(Number((pseudoHash(token + "-v", baseSeed + 29)).toFixed(3)));
    }
    return { token, id: idx, q, k, v };
  });
}

export function computeAttentionMatrix(
  tokens: string[],
  headIndex: number,
  temperature: number = 1.0,
  dK: number = 4
): { matrix: number[][]; rawScores: number[][] } {
  const n = tokens.length;
  const sqrtDk = Math.sqrt(dK);
  const rawScores: number[][] = [];
  const matrix: number[][] = [];

  // Head bias heuristics to demonstrate recognizable multi-head attention behaviors
  for (let i = 0; i < n; i++) {
    const rowRaw: number[] = [];
    const tokI = tokens[i].toLowerCase();

    for (let j = 0; j < n; j++) {
      const tokJ = tokens[j].toLowerCase();
      // Base dot product simulated via token semantic heuristic & head specialization
      let dot = (pseudoHash(tokI + tokJ, headIndex * 41 + (i + 1) * 7 + (j + 1) * 3)) * 4.5;

      // Specialization biases
      if (headIndex === 0) {
        // Head 0: Previous token focus / positional bias
        if (j === i - 1) dot += 4.2;
        if (j === i) dot += 2.0;
      } else if (headIndex === 1) {
        // Head 1: Self-attention dominance (identity)
        if (j === i) dot += 5.5;
      } else if (headIndex === 2) {
        // Head 2: Syntactic opener (attends heavily to token 0 [BOS / first word])
        if (j === 0) dot += 4.8;
      } else if (headIndex === 3) {
        // Head 3: Repetition / lexical match
        if (tokI === tokJ) dot += 6.0;
      } else if (headIndex === 4) {
        // Head 4: Long-range cross attend (first and last tokens)
        if (j === n - 1 || j === 0) dot += 3.8;
      } else if (headIndex === 5) {
        // Head 5: Next-token lookahead
        if (j === i + 1) dot += 4.0;
      } else if (headIndex === 6) {
        // Head 6: Odd vs Even alternating parity
        if ((i + j) % 2 === 0) dot += 2.8;
      } else {
        // Head 7: Diffuse global broadcast
        dot += 1.2;
      }

      // Scaled Dot Product formula step: dot / sqrt(dK)
      const scaled = dot / (sqrtDk * Math.max(0.2, temperature));
      rowRaw.push(Number(scaled.toFixed(3)));
    }
    rawScores.push(rowRaw);

    // Softmax across keys j
    const maxVal = Math.max(...rowRaw);
    const exps = rowRaw.map((v) => Math.exp(v - maxVal));
    const sumExps = exps.reduce((acc, curr) => acc + curr, 0);
    const softmaxRow = exps.map((e) => Number((e / sumExps).toFixed(4)));
    matrix.push(softmaxRow);
  }

  return { matrix, rawScores };
}

export function computeResidualAndNorm(
  inputVec: number[],
  attnOutVec: number[]
): {
  residualSum: number[];
  normalized: number[];
  mean: number;
  variance: number;
} {
  const residualSum = inputVec.map((val, idx) => Number((val + attnOutVec[idx]).toFixed(4)));
  const n = residualSum.length;
  const mean = Number((residualSum.reduce((acc, curr) => acc + curr, 0) / n).toFixed(4));
  const variance = Number(
    (residualSum.reduce((acc, curr) => acc + Math.pow(curr - mean, 2), 0) / n).toFixed(4)
  );
  const std = Math.sqrt(variance + 1e-5);
  const normalized = residualSum.map((v) => Number(((v - mean) / std).toFixed(4)));

  return { residualSum, normalized, mean, variance };
}
