// Sentinel — Structural Integrity Evaluator
// Model: Claude 3.5 Sonnet (Anthropic)
// Evaluation Axis: Contract topology, metadata coherence, deployer provenance
//
// Sentinel traverses the deployer's wallet graph to assess:
// - Wallet age and funding source
// - Prior deployment count and outcomes
// - Metadata field completeness and coherence
// - Supply distribution structure
//
// The evaluation is dispatched via the unified agent registry in ./index.ts
// This file serves as the agent's documentation and any future
// agent-specific preprocessing or postprocessing hooks.

export const AGENT_ID = 'sentinel';
export const MODEL = 'claude-3-5-sonnet-20241022';
export const PROVIDER = 'anthropic';
export const WEIGHT = 0.25;
export const EVALUATION_AXIS = 'structural_integrity';
