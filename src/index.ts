import { Pipeline } from './core/pipeline.js';
import { logger } from './utils/logger.js';
import { ENV } from './config/index.js';

async function main() {
  logger.info(`
  ╔══════════════════════════════════════════╗
  ║                                          ║
  ║              M I D A S                   ║
  ║       Autonomous Token Genesis           ║
  ║            Engine v1.0.0                 ║
  ║                                          ║
  ║         THE PANTHEON — Agent #5          ║
  ║                                          ║
  ╚══════════════════════════════════════════╝
  `);

  // Validate environment
  const required = [
    ['ANTHROPIC_API_KEY', ENV.anthropicKey],
    ['OPENAI_API_KEY', ENV.openaiKey],
    ['SUPABASE_URL', ENV.supabaseUrl],
    ['SUPABASE_SERVICE_KEY', ENV.supabaseKey],
  ] as const;

  const missing = required.filter(([_, val]) => !val).map(([name]) => name);

  if (missing.length > 0) {
    logger.error({ missing }, 'Missing required environment variables');
    process.exit(1);
  }

  if (!ENV.midasPrivateKey) {
    logger.warn('MIDAS_PRIVATE_KEY not set — deployment will be disabled');
  }

  if (ENV.isDryRun) {
    logger.warn('DRY RUN MODE — no on-chain transactions will be executed');
  }

  const pipeline = new Pipeline();
  await pipeline.start();
}

main().catch((err) => {
  logger.fatal({ err }, 'Unhandled fatal error');
  process.exit(1);
});
