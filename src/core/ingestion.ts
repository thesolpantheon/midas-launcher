import WebSocket from 'ws';
import { ENV } from '../config/index.js';
import { TokenEventSchema, type HydratedTokenEvent } from '../types/index.js';
import { CircularBuffer } from '../utils/buffer.js';
import { logger } from '../utils/logger.js';
import { randomUUID } from 'crypto';

const RECONNECT_DELAY_MS = 3000;
const BUFFER_CAPACITY = 256;

export type TokenEventHandler = (event: HydratedTokenEvent) => void;

export class IngestionLayer {
  private ws: WebSocket | null = null;
  private buffer: CircularBuffer<HydratedTokenEvent>;
  private handler: TokenEventHandler | null = null;
  private reconnecting = false;
  private alive = false;

  constructor() {
    this.buffer = new CircularBuffer(BUFFER_CAPACITY);
  }

  onToken(handler: TokenEventHandler): void {
    this.handler = handler;
  }

  start(): void {
    this.alive = true;
    this.connect();
  }

  stop(): void {
    this.alive = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private connect(): void {
    if (!this.alive) return;

    logger.info({ url: ENV.pumpportalWss }, 'Connecting to PumpPortal');

    this.ws = new WebSocket(ENV.pumpportalWss);

    this.ws.on('open', () => {
      logger.info('PumpPortal connected');
      this.reconnecting = false;

      this.ws!.send(JSON.stringify({ method: 'subscribeNewToken' }));
      logger.info('Subscribed to new token events');
    });

    this.ws.on('message', async (raw: Buffer) => {
      try {
        const data = JSON.parse(raw.toString());
        await this.handleMessage(data);
      } catch (err) {
        logger.warn({ err }, 'Failed to parse incoming message');
      }
    });

    this.ws.on('close', () => {
      logger.warn('PumpPortal disconnected');
      this.scheduleReconnect();
    });

    this.ws.on('error', (err) => {
      logger.error({ err }, 'PumpPortal WebSocket error');
      this.scheduleReconnect();
    });
  }

  private scheduleReconnect(): void {
    if (!this.alive || this.reconnecting) return;
    this.reconnecting = true;

    logger.info({ delayMs: RECONNECT_DELAY_MS }, 'Scheduling reconnect');
    setTimeout(() => {
      this.reconnecting = false;
      this.connect();
    }, RECONNECT_DELAY_MS);
  }

  private async handleMessage(data: unknown): Promise<void> {
    const parsed = TokenEventSchema.safeParse(data);
    if (!parsed.success) {
      logger.debug({ errors: parsed.error.issues }, 'Event failed schema validation (dead-letter)');
      return;
    }

    const event = parsed.data;
    const hydrated = await this.hydrate(event);

    if (this.buffer.isFull) {
      logger.warn('Backpressure: buffer full, dropping oldest event');
      this.buffer.pop();
    }

    this.buffer.push(hydrated);

    if (this.handler) {
      this.handler(hydrated);
    }
  }

  private async hydrate(
    event: ReturnType<typeof TokenEventSchema.parse>
  ): Promise<HydratedTokenEvent> {
    let metadata = null;

    if (event.uri) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3000);
        const res = await fetch(event.uri, { signal: controller.signal });
        clearTimeout(timeout);
        if (res.ok) {
          metadata = await res.json();
        }
      } catch {
        // metadata hydration is best-effort
      }
    }

    return {
      ...event,
      metadata,
      timestamp: Date.now(),
      eventId: randomUUID(),
    };
  }
}
