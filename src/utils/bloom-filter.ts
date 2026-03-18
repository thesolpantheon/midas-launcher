import { readFileSync, writeFileSync, existsSync } from 'fs';
import { logger } from './logger.js';

const FILTER_PATH = 'bloom-filter.dat';
const EXPECTED_SIZE = 100_000;

export class BloomFilter {
  private set: Set<string>;

  constructor() {
    this.set = new Set();
    this.load();
  }

  add(key: string): void {
    this.set.add(key);
  }

  has(key: string): boolean {
    return this.set.has(key);
  }

  get size(): number {
    return this.set.size;
  }

  persist(): void {
    try {
      const data = JSON.stringify([...this.set]);
      writeFileSync(FILTER_PATH, data, 'utf-8');
      logger.debug(`Bloom filter persisted: ${this.set.size} entries`);
    } catch (err) {
      logger.error({ err }, 'Failed to persist bloom filter');
    }
  }

  private load(): void {
    try {
      if (existsSync(FILTER_PATH)) {
        const raw = readFileSync(FILTER_PATH, 'utf-8');
        const entries: string[] = JSON.parse(raw);
        entries.forEach((e) => this.set.add(e));
        logger.info(`Bloom filter loaded: ${this.set.size} entries`);
      }
    } catch (err) {
      logger.warn({ err }, 'Failed to load bloom filter, starting fresh');
    }
  }
}

export const exclusionFilter = new BloomFilter();
