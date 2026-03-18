import { MODULE_CONFIG } from '../config/index.js';
import { logger } from '../utils/logger.js';
import type { ModuleSpec } from '../types/index.js';

export interface RevenueVectorConfig {
  target: string;
  isGithub: boolean;
  resolvedAddress: string;
}

export async function buildRevenueVector(spec: ModuleSpec): Promise<RevenueVectorConfig | null> {
  if (spec.type !== 'revenue_vector' || !MODULE_CONFIG.revenueVector.enabled) return null;

  const target = (spec.params.target as string) || MODULE_CONFIG.revenueVector.defaultTarget;
  const isGithub = (spec.params.isGithub as boolean) || false;

  if (!target) {
    logger.warn('Revenue vector: no target specified, skipping');
    return null;
  }

  let resolvedAddress = target;

  // If the target is a GitHub username, resolve to a Solana address
  // via a lookup service or pre-configured mapping
  if (isGithub && MODULE_CONFIG.revenueVector.allowGithubTargets) {
    logger.debug({ github: target }, 'Revenue vector: resolving GitHub target');
    // In production: resolve GitHub username to a Solana wallet
    // via GitHub Sponsors API, a registry contract, or a mapping service
    resolvedAddress = target; // Passthrough for now
  }

  logger.debug({ target, resolvedAddress, isGithub }, 'Revenue vector: configured');

  // In production: this encodes the revenue vector target as an immutable
  // parameter in the token's PDA space. Fees collected by the cashback
  // hook are forwarded to this address on a configurable schedule.

  return {
    target,
    isGithub,
    resolvedAddress,
  };
}
