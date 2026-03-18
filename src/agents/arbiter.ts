// Arbiter — Quantitative Viability Evaluator
// Model: Grok 3 (xAI)
// Evaluation Axis: Supply distribution, bundle detection, liquidity depth
//
// Arbiter carries the highest trust weight (0.35) in the consensus
// protocol due to its quantitative bias. It evaluates:
// - Supply distribution Gini coefficient
// - Bundle probability via transaction graph clustering
// - Initial liquidity depth relative to market cap
// - Organic vs synthetic buy ratio
//
// Dispatched via the unified agent registry in ./index.ts

export const AGENT_ID = 'arbiter';
export const MODEL = 'grok-3';
export const PROVIDER = 'xai';
export const WEIGHT = 0.35;
export const EVALUATION_AXIS = 'quantitative_viability';
