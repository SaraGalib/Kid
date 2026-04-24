// backend/src/services/redis.js
import Redis from 'ioredis';

export let redis;

export async function connectRedis() {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    tls: process.env.REDIS_URL?.startsWith('rediss://') ? {} : undefined,
  });
  await redis.connect();
  console.log('[Redis] Connected');
}
