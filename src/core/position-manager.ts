import WebSocket from 'ws';
import { DEPLOY_CONFIG, ENV } from '../config/index.js';
import { logger } from '../utils/logger.js';
import type { DeploymentResult, PositionState } from '../types/index.js';

export class PositionManager {
  private positions: Map<string, PositionState> = new Map();
  private ws: WebSocket | null = null;
  private intervals: Map<string, NodeJS.Timer> = new Map();

  async trackPosition(deployment: DeploymentResult): Promise<void> {
    const position: PositionState = {
      mint: deployment.mint,
      entryPrice: 0,
      currentPrice: 0,
      entryTime: Date.now(),
      solInvested: 0,
      status: 'open',
    };

    this.positions.set(deployment.mint, position);

    logger.info(
      { mint: deployment.mint, name: deployment.concept.name },
      'Position tracking started'
    );

    this.subscribeToTrades(deployment.mint);
    this.startExitLoop(deployment.mint);
  }

  private subscribeToTrades(mint: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.ws = new WebSocket(ENV.pumpportalWss);
      this.ws.on('open', () => {
        this.ws!.send(
          JSON.stringify({
            method: 'subscribeTokenTrade',
            keys: [mint],
          })
        );
      });
      this.ws.on('message', (raw: Buffer) => {
        try {
          const data = JSON.parse(raw.toString());
          this.handleTradeUpdate(data);
        } catch {}
      });
    } else {
      this.ws.send(
        JSON.stringify({
          method: 'subscribeTokenTrade',
          keys: [mint],
        })
      );
    }
  }

  private handleTradeUpdate(data: Record<string, unknown>): void {
    const mint = data.mint as string;
    const position = this.positions.get(mint);
    if (!position) return;

    if (data.marketCapSol) {
      position.currentPrice = data.marketCapSol as number;
    }
  }

  private startExitLoop(mint: string): void {
    const config = DEPLOY_CONFIG.position;

    const interval = setInterval(() => {
      const position = this.positions.get(mint);
      if (!position || position.status !== 'open') {
        this.clearInterval(mint);
        return;
      }

      const elapsed = Date.now() - position.entryTime;
      const priceMultiple =
        position.entryPrice > 0
          ? position.currentPrice / position.entryPrice
          : 0;

      // Exit conditions
      let shouldExit = false;
      let reason = '';

      // Take profit
      if (priceMultiple >= config.takeProfitMultiple) {
        shouldExit = true;
        reason = `take-profit (${priceMultiple.toFixed(2)}x)`;
      }

      // Stop loss
      if (priceMultiple > 0 && priceMultiple <= 1 - config.stopLossPercent) {
        shouldExit = true;
        reason = `stop-loss (${priceMultiple.toFixed(2)}x)`;
      }

      // Time decay
      if (elapsed >= config.maxHoldTimeMs) {
        shouldExit = true;
        reason = `max-hold-time (${(elapsed / 60000).toFixed(0)}m)`;
      }

      if (shouldExit) {
        this.executeExit(mint, reason);
      }
    }, config.checkIntervalMs);

    this.intervals.set(mint, interval);
  }

  private async executeExit(mint: string, reason: string): Promise<void> {
    const position = this.positions.get(mint);
    if (!position || position.status !== 'open') return;

    position.status = 'exited';
    position.exitTime = Date.now();
    position.exitPrice = position.currentPrice;
    position.pnl = position.exitPrice - position.entryPrice;

    logger.info(
      {
        mint,
        reason,
        entryPrice: position.entryPrice,
        exitPrice: position.exitPrice,
        pnl: position.pnl,
        holdTimeMs: position.exitTime - position.entryTime,
      },
      'Position exited'
    );

    // In production: construct and submit sell transaction
    // via the pump.fun bonding curve sell instruction

    this.clearInterval(mint);
    this.unsubscribeFromTrades(mint);
  }

  private unsubscribeFromTrades(mint: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          method: 'unsubscribeTokenTrade',
          keys: [mint],
        })
      );
    }
  }

  private clearInterval(mint: string): void {
    const interval = this.intervals.get(mint);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(mint);
    }
  }

  getOpenPositions(): PositionState[] {
    return [...this.positions.values()].filter((p) => p.status === 'open');
  }

  getAllPositions(): PositionState[] {
    return [...this.positions.values()];
  }

  shutdown(): void {
    for (const mint of this.intervals.keys()) {
      this.clearInterval(mint);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
