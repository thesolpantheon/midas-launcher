import { getConnection } from './rpc.js';
import { DEPLOY_CONFIG } from '../config/index.js';
import { logger } from './logger.js';

export async function estimatePriorityFee(): Promise<number> {
  try {
    const conn = getConnection();
    const fees = await conn.getRecentPrioritizationFees();

    if (!fees.length) return DEPLOY_CONFIG.priorityFee.maxLamports;

    const sorted = fees.map((f) => f.prioritizationFee).sort((a, b) => a - b);
    const idx = Math.floor(sorted.length * (DEPLOY_CONFIG.priorityFee.percentile / 100));
    const estimated = sorted[idx] || sorted[sorted.length - 1];

    return Math.min(estimated, DEPLOY_CONFIG.priorityFee.maxLamports);
  } catch (err) {
    logger.warn({ err }, 'Priority fee estimation failed, using max');
    return DEPLOY_CONFIG.priorityFee.maxLamports;
  }
}
