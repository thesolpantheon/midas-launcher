export type Disposition = 'REPLICATE' | 'OBSERVE' | 'DISCARD';

export interface EvaluationResult {
  agentId: string;
  score: number; // 0-1 continuous viability score
  disposition: Disposition;
  reasoning: string;
  factors: Record<string, number>;
  latencyMs: number;
}

export interface ConsensusResult {
  passed: boolean;
  weightedScore: number;
  threshold: number;
  evaluations: EvaluationResult[];
  tokenMint: string;
  timestamp: number;
}
