export const MODULE_CONFIG = {
  cashback: {
    enabled: true,
    defaultBps: 150, // 1.5%
    maxBps: 500,
    minBps: 50,
  },
  revenueVector: {
    enabled: true,
    defaultTarget: process.env.REVENUE_VECTOR_TARGET || '',
    allowGithubTargets: true,
    allowWalletTargets: true,
  },
  metadataBinder: {
    enabled: true,
    storageBackend: 'ipfs',
    imageSynthesis: {
      provider: 'openai',
      model: 'dall-e-3',
      size: '1024x1024',
    },
  },
};
