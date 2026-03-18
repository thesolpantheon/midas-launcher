export interface DerivativeConcept {
  name: string;
  symbol: string;
  description: string;
  imagePrompt: string;
  imageUri: string | null;
  narrative: string;
  modules: ModuleSpec[];
  sourceToken: string;
}

export interface ModuleSpec {
  type: 'cashback' | 'revenue_vector' | 'metadata_binder';
  params: Record<string, unknown>;
}

export interface DeploymentResult {
  mint: string;
  signature: string;
  timestamp: number;
  concept: DerivativeConcept;
  modules: ModuleSpec[];
}

export interface PositionState {
  mint: string;
  entryPrice: number;
  currentPrice: number;
  entryTime: number;
  solInvested: number;
  status: 'open' | 'closed' | 'exited';
  exitPrice?: number;
  exitTime?: number;
  pnl?: number;
}
