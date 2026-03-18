import { buildCashbackInstruction } from './cashback.js';
import { buildRevenueVector } from './revenue-vector.js';
import { bindMetadata } from './metadata-binder.js';
import { logger } from '../utils/logger.js';
import type { DerivativeConcept, ModuleSpec } from '../types/index.js';

export interface ResolvedModules {
  cashback: ReturnType<typeof buildCashbackInstruction>;
  revenueVector: Awaited<ReturnType<typeof buildRevenueVector>>;
  metadata: Awaited<ReturnType<typeof bindMetadata>>;
}

export async function resolveModules(concept: DerivativeConcept): Promise<ResolvedModules> {
  logger.info(
    { modules: concept.modules.map((m) => m.type) },
    'Module resolver: traversing DAG'
  );

  const cashbackSpec = concept.modules.find((m) => m.type === 'cashback');
  const revenueSpec = concept.modules.find((m) => m.type === 'revenue_vector');

  const [cashback, revenueVector, metadata] = await Promise.all([
    cashbackSpec ? buildCashbackInstruction(cashbackSpec) : null,
    revenueSpec ? buildRevenueVector(revenueSpec) : null,
    bindMetadata(concept),
  ]);

  logger.info(
    {
      cashback: !!cashback,
      revenueVector: !!revenueVector,
      metadata: !!metadata,
    },
    'Module resolver: resolution complete'
  );

  return { cashback, revenueVector, metadata };
}
