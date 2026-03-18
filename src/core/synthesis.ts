import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { ENV } from '../config/index.js';
import { MODULE_CONFIG } from '../config/index.js';
import { logger } from '../utils/logger.js';
import type { HydratedTokenEvent, ConsensusResult, DerivativeConcept, ModuleSpec } from '../types/index.js';

const anthropic = new Anthropic({ apiKey: ENV.anthropicKey });
const openai = new OpenAI({ apiKey: ENV.openaiKey });

export class SynthesisEngine {
  async synthesize(
    event: HydratedTokenEvent,
    consensus: ConsensusResult
  ): Promise<DerivativeConcept> {
    logger.info({ mint: event.mint }, 'Phase 1: Concept distillation');

    const concept = await this.distillConcept(event, consensus);

    logger.info({ mint: event.mint }, 'Phase 2: Module resolution');

    concept.modules = this.resolveModules(concept);

    logger.info({ mint: event.mint }, 'Phase 3: Image synthesis');

    concept.imageUri = await this.synthesizeImage(concept);

    logger.info(
      {
        name: concept.name,
        symbol: concept.symbol,
        modules: concept.modules.map((m) => m.type),
      },
      'Synthesis complete'
    );

    return concept;
  }

  private async distillConcept(
    event: HydratedTokenEvent,
    consensus: ConsensusResult
  ): Promise<DerivativeConcept> {
    const evaluationContext = consensus.evaluations
      .map((e) => `${e.agentId}: score=${e.score.toFixed(2)}, disposition=${e.disposition}, reasoning=${e.reasoning}`)
      .join('\n');

    const response = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 1024,
      system: `You are Weaver, the derivative synthesis agent for Midas.
Given a source token and evaluation context, create a derivative concept.
The derivative must be:
- Semantically related but distinct (mutated name and symbol)
- Improved with a clear narrative angle
- Compatible with cashback and fee routing modules

Return JSON only:
{
  "name": string,
  "symbol": string (3-8 chars uppercase),
  "description": string (max 200 chars),
  "imagePrompt": string (for image generation),
  "narrative": string (the angle/hook)
}`,
      messages: [
        {
          role: 'user',
          content: `Source token:
- Name: ${event.name || 'unknown'}
- Symbol: ${event.symbol || 'unknown'}
- Metadata: ${event.metadata ? JSON.stringify(event.metadata) : 'none'}

Evaluation context:
${evaluationContext}

Create a derivative concept.`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '{}';
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

    return {
      name: parsed.name || `${event.name || 'Token'} V2`,
      symbol: parsed.symbol || `${(event.symbol || 'TKN').slice(0, 5)}V2`,
      description: parsed.description || '',
      imagePrompt: parsed.imagePrompt || '',
      imageUri: null,
      narrative: parsed.narrative || '',
      modules: [],
      sourceToken: event.mint,
    };
  }

  private resolveModules(concept: DerivativeConcept): ModuleSpec[] {
    const modules: ModuleSpec[] = [];

    // Metadata binder is always included
    if (MODULE_CONFIG.metadataBinder.enabled) {
      modules.push({
        type: 'metadata_binder',
        params: {
          name: concept.name,
          symbol: concept.symbol,
          description: concept.description,
          imageUri: concept.imageUri,
        },
      });
    }

    // Cashback module
    if (MODULE_CONFIG.cashback.enabled) {
      modules.push({
        type: 'cashback',
        params: {
          bps: MODULE_CONFIG.cashback.defaultBps,
        },
      });
    }

    // Revenue vector
    if (MODULE_CONFIG.revenueVector.enabled && MODULE_CONFIG.revenueVector.defaultTarget) {
      modules.push({
        type: 'revenue_vector',
        params: {
          target: MODULE_CONFIG.revenueVector.defaultTarget,
          isGithub: MODULE_CONFIG.revenueVector.allowGithubTargets,
        },
      });
    }

    return modules;
  }

  private async synthesizeImage(concept: DerivativeConcept): Promise<string | null> {
    if (!concept.imagePrompt) return null;

    try {
      const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt: `${concept.imagePrompt}. Style: clean, modern, crypto token art. Square format.`,
        n: 1,
        size: '1024x1024',
      });

      return response.data[0]?.url || null;
    } catch (err) {
      logger.warn({ err }, 'Image synthesis failed, proceeding without image');
      return null;
    }
  }
}
