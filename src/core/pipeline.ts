import { createClient } from '@supabase/supabase-js';
import { IngestionLayer } from './ingestion.js';
import { ConsensusEngine } from './consensus.js';
import { SynthesisEngine } from './synthesis.js';
import { Deployer } from './deployer.js';
import { PositionManager } from './position-manager.js';
import { resolveModules } from '../modules/resolver.js';
import { exclusionFilter } from '../utils/bloom-filter.js';
import { logger } from '../utils/logger.js';
import { ENV } from '../config/index.js';
import type { HydratedTokenEvent } from '../types/index.js';

export class Pipeline {
  private ingestion: IngestionLayer;
  private consensus: ConsensusEngine;
  private synthesis: SynthesisEngine;
  private deployer: Deployer;
  private positionManager: PositionManager;
  private supabase;

  private stats = {
    tokensIngested: 0,
    tokensEvaluated: 0,
    quorumPassed: 0,
    tokensDeployed: 0,
    deploymentsFailed: 0,
    startTime: Date.now(),
  };

  constructor() {
    this.ingestion = new IngestionLayer();
    this.consensus = new ConsensusEngine();
    this.synthesis = new SynthesisEngine();
    this.deployer = new Deployer();
    this.positionManager = new PositionManager();

    this.supabase = createClient(ENV.supabaseUrl, ENV.supabaseKey);
  }

  async start(): Promise<void> {
    logger.info(
      {
        dryRun: ENV.isDryRun,
        wallet: 'midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5',
      },
      '=== MIDAS PIPELINE STARTING ==='
    );

    this.ingestion.onToken((event) => this.processToken(event));
    this.ingestion.start();

    // Graceful shutdown
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  private async processToken(event: HydratedTokenEvent): Promise<void> {
    this.stats.tokensIngested++;

    // Skip self-deployments
    if (event.traderPublicKey === 'midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5') {
      logger.debug({ mint: event.mint }, 'Skipping self-deployment');
      return;
    }

    // Log to Supabase (fire and forget)
    this.logTokenEvent(event);

    // Evaluate
    this.stats.tokensEvaluated++;
    const consensus = await this.consensus.evaluate(event);

    // Log evaluation
    this.logEvaluation(event, consensus);

    if (!consensus.passed) return;

    // Quorum passed — synthesize
    this.stats.quorumPassed++;
    logger.info(
      {
        mint: event.mint,
        name: event.name,
        score: consensus.weightedScore.toFixed(4),
      },
      'Token passed quorum — initiating synthesis'
    );

    try {
      const concept = await this.synthesis.synthesize(event, consensus);
      const modules = await resolveModules(concept);

      // Deploy
      const deployment = await this.deployer.deploy(concept);

      if (deployment) {
        this.stats.tokensDeployed++;
        logger.info(
          {
            mint: deployment.mint,
            name: concept.name,
            signature: deployment.signature,
          },
          'DEPLOYMENT SUCCESSFUL'
        );

        // Log deployment
        this.logDeployment(deployment);

        // Track position
        await this.positionManager.trackPosition(deployment);
      } else {
        this.stats.deploymentsFailed++;
      }
    } catch (err) {
      this.stats.deploymentsFailed++;
      logger.error({ err, mint: event.mint }, 'Synthesis/deployment pipeline error');
    }
  }

  private async logTokenEvent(event: HydratedTokenEvent): Promise<void> {
    try {
      await this.supabase.from('tokens').upsert(
        {
          mint: event.mint,
          name: event.name,
          symbol: event.symbol,
          uri: event.uri || null,
          creator: event.traderPublicKey,
          market_cap: event.marketCapSol || null,
          raw_data: event,
          is_midas: false,
        },
        { onConflict: 'mint', ignoreDuplicates: true }
      );
    } catch (err) {
      logger.debug({ err }, 'Token event log failed (non-critical)');
    }
  }

  private async logEvaluation(
    event: HydratedTokenEvent,
    consensus: ReturnType<Awaited<ReturnType<ConsensusEngine['evaluate']>> extends infer T ? () => T : never>
  ): Promise<void> {
    try {
      await this.supabase.from('midas_evaluations').upsert(
        {
          token_mint: event.mint,
          passed: consensus.passed,
          weighted_score: consensus.weightedScore,
          evaluations: consensus.evaluations,
          timestamp: new Date().toISOString(),
        },
        { onConflict: 'token_mint', ignoreDuplicates: true }
      );
    } catch (err) {
      logger.debug({ err }, 'Evaluation log failed (non-critical)');
    }
  }

  private async logDeployment(deployment: { mint: string; signature: string; concept: { name: string; symbol: string }; modules: unknown[] }): Promise<void> {
    try {
      await this.supabase.from('tokens').upsert(
        {
          mint: deployment.mint,
          name: deployment.concept.name,
          symbol: deployment.concept.symbol,
          is_midas: true,
          raw_data: deployment,
        },
        { onConflict: 'mint' }
      );
    } catch (err) {
      logger.debug({ err }, 'Deployment log failed (non-critical)');
    }
  }

  private shutdown(): void {
    logger.info(this.stats, '=== MIDAS PIPELINE SHUTTING DOWN ===');

    this.ingestion.stop();
    this.positionManager.shutdown();
    exclusionFilter.persist();

    logger.info('Bloom filter persisted. Goodbye.');
    process.exit(0);
  }
}
