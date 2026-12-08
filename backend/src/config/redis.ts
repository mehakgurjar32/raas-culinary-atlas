import IORedis from 'ioredis';
import { env, integrations } from './env';

let redisClient: IORedis | null = null;

export function getRedisConnection(): IORedis | null {
  if (!integrations.hasRedis) return null;
  if (!redisClient) {
    redisClient = new IORedis(env.redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    redisClient.on('error', (err) => {
      console.warn('[Redis] Connection warning:', err.message);
    });
  }
  return redisClient;
}
