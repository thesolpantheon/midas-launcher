import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { AGENTS, ENV } from '../config/index.js';
import type { AgentSpec } from '../config/agents.config.js';
import type { HydratedTokenEvent, EvaluationResult, Disposition } from '../types/index.js';
import { agentLogger } from '../utils/logger.js';

const anthropic = new Anthropic({ apiKey: ENV.anthropicKey });
const openai = new OpenAI({ apiKey: ENV.openaiKey });
const xai = new OpenAI({ apiKey: ENV.xaiKey, baseURL: 'https://api.x.ai/v1' });

function getClient(provider: AgentSpec['provider']) {
  switch (provider) {
    case 'anthropic': return anthropic;
    case 'openai': return openai;
    case 'xai': return xai;
  }
}

function buildPrompt(event: HydratedTokenEvent): string {
  return `Evaluate this token launch:
- Mint: ${event.mint}
- Name: ${event.name || 'unknown'}
- Symbol: ${event.symbol || 'unknown'}
- Creator: ${event.traderPublicKey}
- Market Cap: ${event.marketCapSol || 'unknown'} SOL
- Metadata: ${event.metadata ? JSON.stringify(event.metadata) : 'none'}

Provide your evaluation as JSON.`;
}

async function evaluateWithAnthropic(
  spec: AgentSpec,
  event: HydratedTokenEvent
): Promise<EvaluationResult> {
  const log = agentLogger(spec.id);
  const start = Date.now();

  try {
    const response = await anthropic.messages.create({
      model: spec.model,
      max_tokens: 1024,
      system: spec.systemPrompt,
      messages: [{ role: 'user', content: buildPrompt(event) }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

    return {
      agentId: spec.id,
      score: Math.max(0, Math.min(1, parsed.score)),
      disposition: parsed.disposition as Disposition,
      reasoning: parsed.reasoning || '',
      factors: parsed.factors || {},
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    log.error({ err }, 'Evaluation failed');
    return {
      agentId: spec.id,
      score: 0,
      disposition: 'DISCARD',
      reasoning: `Agent error: ${err}`,
      factors: {},
      latencyMs: Date.now() - start,
    };
  }
}

async function evaluateWithOpenAI(
  spec: AgentSpec,
  client: OpenAI,
  event: HydratedTokenEvent
): Promise<EvaluationResult> {
  const log = agentLogger(spec.id);
  const start = Date.now();

  try {
    const response = await client.chat.completions.create({
      model: spec.model,
      max_tokens: 1024,
      messages: [
        { role: 'system', content: spec.systemPrompt },
        { role: 'user', content: buildPrompt(event) },
      ],
    });

    const text = response.choices[0]?.message?.content || '';
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

    return {
      agentId: spec.id,
      score: Math.max(0, Math.min(1, parsed.score)),
      disposition: parsed.disposition as Disposition,
      reasoning: parsed.reasoning || '',
      factors: parsed.factors || {},
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    log.error({ err }, 'Evaluation failed');
    return {
      agentId: spec.id,
      score: 0,
      disposition: 'DISCARD',
      reasoning: `Agent error: ${err}`,
      factors: {},
      latencyMs: Date.now() - start,
    };
  }
}

export async function evaluateToken(
  event: HydratedTokenEvent
): Promise<EvaluationResult[]> {
  const specs = Object.values(AGENTS);

  const evaluations = await Promise.allSettled(
    specs.map(async (spec) => {
      const timeoutPromise = new Promise<EvaluationResult>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), spec.timeout)
      );

      const evalPromise =
        spec.provider === 'anthropic'
          ? evaluateWithAnthropic(spec, event)
          : evaluateWithOpenAI(spec, getClient(spec.provider) as OpenAI, event);

      return Promise.race([evalPromise, timeoutPromise]);
    })
  );

  return evaluations.map((result, i) => {
    if (result.status === 'fulfilled') return result.value;
    return {
      agentId: specs[i].id,
      score: 0,
      disposition: 'DISCARD' as Disposition,
      reasoning: `Agent timed out or failed: ${result.reason}`,
      factors: {},
      latencyMs: specs[i].timeout,
    };
  });
}
