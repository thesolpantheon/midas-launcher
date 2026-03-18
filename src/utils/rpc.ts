import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { DEPLOY_CONFIG } from '../config/index.js';
import { logger } from './logger.js';

let activeConnection: Connection | null = null;

export function getConnection(): Connection {
  if (!activeConnection) {
    activeConnection = new Connection(DEPLOY_CONFIG.rpcEndpoints[0], 'confirmed');
  }
  return activeConnection;
}

export async function getBalance(address: string): Promise<number> {
  for (const endpoint of DEPLOY_CONFIG.rpcEndpoints) {
    try {
      const conn = new Connection(endpoint, 'confirmed');
      const pubkey = new PublicKey(address);
      const lamports = await conn.getBalance(pubkey);
      return lamports / LAMPORTS_PER_SOL;
    } catch (err) {
      logger.warn({ endpoint, err }, 'RPC balance fetch failed, trying next');
      continue;
    }
  }
  throw new Error('All RPC endpoints failed for balance fetch');
}

export async function getPnl(): Promise<{ balance: number; pnl: number; pnlPercent: number }> {
  const balance = await getBalance(DEPLOY_CONFIG.wallet);
  const pnl = balance - DEPLOY_CONFIG.startingBalance;
  const pnlPercent = (pnl / DEPLOY_CONFIG.startingBalance) * 100;
  return { balance, pnl, pnlPercent };
}
