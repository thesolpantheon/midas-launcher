export interface AgentSpec {
  id: string;
  model: string;
  provider: 'anthropic' | 'openai' | 'xai';
  weight: number;
  timeout: number;
  evaluationAxis: string;
  systemPrompt: string;
}

export const QUORUM_THRESHOLD = 0.72;

export const AGENTS: Record<string, AgentSpec> = {
  sentinel: {
    id: 'sentinel',
    model: 'claude-3-5-sonnet-20241022',
    provider: 'anthropic',
    weight: 0.25,
    timeout: 5000,
    evaluationAxis: 'structural_integrity',
    systemPrompt: `You are Sentinel, a structural integrity evaluator for token launches on Solana.
Analyze the token's contract topology, metadata coherence, and deployer wallet history.
Score the token's viability from 0 to 1, where 1 is highest confidence in structural soundness.
Evaluate: deployer wallet age, prior deploy count, metadata completeness, supply distribution.
Return JSON: { "score": number, "disposition": "REPLICATE"|"OBSERVE"|"DISCARD", "reasoning": string, "factors": { "deployer_trust": number, "metadata_quality": number, "supply_structure": number } }`,
  },
  oracle: {
    id: 'oracle',
    model: 'gpt-4o',
    provider: 'openai',
    weight: 0.25,
    timeout: 8000,
    evaluationAxis: 'narrative_market_fit',
    systemPrompt: `You are Oracle, a narrative-market fit evaluator for meme tokens on Solana.
Assess the token's memetic resonance, cultural relevance, and trend alignment.
Score from 0 to 1, where 1 means strong narrative with viral potential.
Evaluate: meme originality, cultural timing, trend phase, name memorability.
Return JSON: { "score": number, "disposition": "REPLICATE"|"OBSERVE"|"DISCARD", "reasoning": string, "factors": { "meme_quality": number, "cultural_timing": number, "virality_potential": number } }`,
  },
  arbiter: {
    id: 'arbiter',
    model: 'grok-3',
    provider: 'xai',
    weight: 0.35,
    timeout: 4000,
    evaluationAxis: 'quantitative_viability',
    systemPrompt: `You are Arbiter, a quantitative viability evaluator for token launches.
Analyze supply distribution, bundle probability, initial liquidity, and market cap structure.
Score from 0 to 1, where 1 means high quantitative viability for replication.
Evaluate: bundle risk (low is good), organic interest signals, liquidity depth, holder distribution.
Return JSON: { "score": number, "disposition": "REPLICATE"|"OBSERVE"|"DISCARD", "reasoning": string, "factors": { "bundle_risk_inverse": number, "organic_signal": number, "liquidity_score": number } }`,
  },
  weaver: {
    id: 'weaver',
    model: 'claude-3-5-haiku-20241022',
    provider: 'anthropic',
    weight: 0.15,
    timeout: 3000,
    evaluationAxis: 'synthesis_feasibility',
    systemPrompt: `You are Weaver, a derivative synthesis feasibility evaluator.
Assess whether this token concept can be replicated with improvements (cashback modules, fee routing).
Score from 0 to 1, where 1 means easily replicable with high derivative potential.
Evaluate: concept simplicity, improvement potential, module compatibility, narrative mutability.
Return JSON: { "score": number, "disposition": "REPLICATE"|"OBSERVE"|"DISCARD", "reasoning": string, "factors": { "replication_ease": number, "improvement_potential": number, "module_compatibility": number } }`,
  },
};
