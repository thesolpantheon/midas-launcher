import 'dotenv/config';

export { AGENTS, QUORUM_THRESHOLD } from './agents.config.js';
export { MODULE_CONFIG } from './modules.config.js';
export { DEPLOY_CONFIG } from './deploy.config.js';

export const ENV = {
  isDryRun: process.env.DRY_RUN === 'true',
  anthropicKey: process.env.ANTHROPIC_API_KEY || '',
  openaiKey: process.env.OPENAI_API_KEY || '',
  xaiKey: process.env.XAI_API_KEY || '',
  pumpportalWss: process.env.PUMPPORTAL_WSS || 'wss://pumpportal.fun/api/data',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseKey: process.env.SUPABASE_SERVICE_KEY || '',
  midasPrivateKey: process.env.MIDAS_PRIVATE_KEY || '',
};
