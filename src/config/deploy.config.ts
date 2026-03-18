export const DEPLOY_CONFIG = {
  wallet: 'midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5',
  startingBalance: 7,
  rpcEndpoints: [
    process.env.SOLANA_RPC_URL || 'https://rpc.ankr.com/solana',
    process.env.SOLANA_RPC_FALLBACK || 'https://api.mainnet-beta.solana.com',
  ],
  priorityFee: {
    strategy: 'dynamic' as const,
    maxLamports: 500_000,
    percentile: 75,
  },
  position: {
    takeProfitMultiple: 2.5,
    stopLossPercent: 0.35,
    maxHoldTimeMs: 3_600_000,
    volumeExitThreshold: 0.1,
    checkIntervalMs: 5_000,
  },
  pumpfun: {
    programId: '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
    feeRecipient: 'CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbCJ6NKPzFaFAj',
  },
};
