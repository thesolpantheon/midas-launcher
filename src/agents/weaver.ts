// Weaver — Derivative Synthesis Feasibility Evaluator
// Model: Claude 3.5 Haiku (Anthropic)
// Evaluation Axis: Replication complexity, module compatibility, narrative mutability
//
// Weaver has the lowest trust weight (0.15) to prevent synthesis-affirmative
// bias from dominating the consensus surface. It evaluates:
// - Concept simplicity and replication feasibility
// - Cashback module compatibility
// - Revenue vector topology viability
// - Narrative mutation potential (can the concept be improved?)
//
// Post-consensus, Weaver also serves as the concept distillation agent,
// generating the full DerivativeConcept specification for the synthesis engine.
//
// Dispatched via the unified agent registry in ./index.ts

export const AGENT_ID = 'weaver';
export const MODEL = 'claude-3-5-haiku-20241022';
export const PROVIDER = 'anthropic';
export const WEIGHT = 0.15;
export const EVALUATION_AXIS = 'synthesis_feasibility';
