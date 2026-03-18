import { AGENTS, QUORUM_THRESHOLD } from '../config/index.js';
import { evaluateToken } from '../agents/index.js';
import { exclusionFilter } from '../utils/bloom-filter.js';
import { logger } from '../utils/logger.js';
import type { HydratedTokenEvent, ConsensusResult, EvaluationResult } from '../types/index.js';

export class ConsensusEngine {
  private threshold: number;

  constructor(threshold: number = QUORUM_THRESHOLD) {
    this.threshold = threshold;
  }

  async evaluate(event: HydratedTokenEvent): Promise<ConsensusResult> {
    // Check exclusion filter first
    if (exclusionFilter.has(event.mint)) {
      logger.debug({ mint: event.mint }, 'Token in exclusion filter, skipping');
      return {
        passed: false,
        weightedScore: 0,
        threshold: this.threshold,
        evaluations: [],
        tokenMint: event.mint,
        timestamp: Date.now(),
      };
    }

    logger.info(
      { mint: event.mint, name: event.name, symbol: event.symbol },
      'Dispatching to evaluation mesh'
    );

    // Parallel evaluation across all agents
    const evaluations = await evaluateToken(event);

    // Compute weighted score: Σ(wᵢ · sᵢ)
    const weightedScore = this.computeWeightedScore(evaluations);
    const passed = weightedScore >= this.threshold;

    // Add to exclusion filter regardless of outcome
    exclusionFilter.add(event.mint);

    const result: ConsensusResult = {
      passed,
      weightedScore,
      threshold: this.threshold,
      evaluations,
      tokenMint: event.mint,
      timestamp: Date.now(),
    };

    logger.info(
      {
        mint: event.mint,
        weightedScore: weightedScore.toFixed(4),
        threshold: this.threshold,
        passed,
        agentScores: evaluations.map((e) => ({
          agent: e.agentId,
          score: e.score.toFixed(3),
          disposition: e.disposition,
          latency: `${e.latencyMs}ms`,
        })),
      },
      passed ? 'QUORUM PASSED — advancing to synthesis' : 'Quorum not met — discarding'
    );

    return result;
  }

  private computeWeightedScore(evaluations: EvaluationResult[]): number {
    let totalWeight = 0;
    let weightedSum = 0;

    for (const evaluation of evaluations) {
      const agentConfig = AGENTS[evaluation.agentId];
      if (!agentConfig) continue;

      weightedSum += agentConfig.weight * evaluation.score;
      totalWeight += agentConfig.weight;
    }

    // Normalize in case not all agents responded
    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }
}
