import { MongoClient } from 'mongodb';
import crypto from 'crypto';

interface PoolEntry {
  client: MongoClient;
  lastUsed: Date;
}

class ConnectionPool {
  private pools: Map<string, PoolEntry> = new Map();
  private cleanupInterval: NodeJS.Timeout;
  private readonly IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Clean up idle connections every minute
    this.cleanupInterval = setInterval(() => this.cleanupIdleConnections(), 60 * 1000);
  }

  private hashConnectionString(connectionString: string): string {
    return crypto.createHash('sha256').update(connectionString).digest('hex').slice(0, 16);
  }

  async getConnection(connectionString: string): Promise<MongoClient> {
    const hash = this.hashConnectionString(connectionString);
    const existing = this.pools.get(hash);

    if (existing) {
      existing.lastUsed = new Date();
      return existing.client;
    }

    const client = new MongoClient(connectionString);
    await client.connect();

    this.pools.set(hash, {
      client,
      lastUsed: new Date(),
    });

    return client;
  }

  async closeConnection(connectionString: string): Promise<void> {
    const hash = this.hashConnectionString(connectionString);
    const entry = this.pools.get(hash);

    if (entry) {
      await entry.client.close();
      this.pools.delete(hash);
    }
  }

  private async cleanupIdleConnections(): Promise<void> {
    const now = new Date();
    const toRemove: string[] = [];

    for (const [hash, entry] of this.pools) {
      if (now.getTime() - entry.lastUsed.getTime() > this.IDLE_TIMEOUT_MS) {
        toRemove.push(hash);
      }
    }

    for (const hash of toRemove) {
      const entry = this.pools.get(hash);
      if (entry) {
        await entry.client.close();
        this.pools.delete(hash);
        console.log(`Closed idle connection: ${hash}`);
      }
    }
  }

  async closeAll(): Promise<void> {
    clearInterval(this.cleanupInterval);
    for (const [hash, entry] of this.pools) {
      await entry.client.close();
    }
    this.pools.clear();
  }

  getPoolSize(): number {
    return this.pools.size;
  }
}

export const connectionPool = new ConnectionPool();
