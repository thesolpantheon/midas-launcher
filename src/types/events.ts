import { z } from 'zod';

export const TokenEventSchema = z.object({
  mint: z.string(),
  name: z.string().optional(),
  symbol: z.string().optional(),
  uri: z.string().optional(),
  traderPublicKey: z.string(),
  marketCapSol: z.number().optional(),
  signature: z.string().optional(),
  initialBuy: z.number().optional(),
});

export type TokenCreationEvent = z.infer<typeof TokenEventSchema>;

export interface HydratedTokenEvent extends TokenCreationEvent {
  metadata: TokenMetadata | null;
  timestamp: number;
  eventId: string;
}

export interface TokenMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  attributes?: Record<string, unknown>;
}
