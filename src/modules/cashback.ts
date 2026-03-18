import { MODULE_CONFIG } from '../config/index.js';
import { logger } from '../utils/logger.js';
import type { ModuleSpec } from '../types/index.js';

export interface CashbackConfig {
  bps: number;
  beneficiary: string;
}

export function buildCashbackInstruction(spec: ModuleSpec): CashbackConfig | null {
  if (spec.type !== 'cashback' || !MODULE_CONFIG.cashback.enabled) return null;

  const bps = Math.min(
    Math.max(spec.params.bps as number || MODULE_CONFIG.cashback.defaultBps, MODULE_CONFIG.cashback.minBps),
    MODULE_CONFIG.cashback.maxBps
  );

  logger.debug({ bps }, 'Cashback module: building CPI hook');

  // In production: this returns the instruction data for a CPI hook
  // that intercepts transfer instructions and redirects `bps` basis
  // points to the beneficiary address.
  //
  // The hook is embedded in the token's transfer instruction handler
  // via a program-derived address (PDA) that holds the cashback config.

  return {
    bps,
    beneficiary: MODULE_CONFIG.revenueVector.defaultTarget,
  };
}
