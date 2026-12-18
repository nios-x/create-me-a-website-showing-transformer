export type ModelArchitectureId = 'vaswani' | 'bert' | 'gpt' | 'vit'

export interface ModelSpec {
  id: ModelArchitectureId
  name: string
  codeName: string
  year: number
  primaryPaper: string
  paperCitation: string
  paradigm: 'Encoder-Decoder' | 'Encoder-Only' | 'Decoder-Only' | 'Vision-Encoder'
  maskingType: 'None (Bidirectional)' | 'Causal (Auto-regressive)' | 'Cross + Causal' | 'Bidirectional Patch'
  positionalEmbedding: 'Sinusoidal (Absolute)' | 'Learned 1D Absolute' | 'RoPE / Learned Absolute' | 'Learned 1D/2D Patch'
  feedForwardRatio: number // typically 4x
  normPlacement: 'Post-LN' | 'Pre-LN'
  activation: 'ReLU' | 'GELU' | 'SwiGLU / GeLU' | 'GELU'
  inputRepresentation: string
  defaultHidden: number
  defaultLayers: number
  defaultHeads: number
  defaultVocabOrPatches: number
  summary: string
  blockBlueprint: {
    inputs: string[]
    stack: string[]
    outputs: string[]
  }
}
