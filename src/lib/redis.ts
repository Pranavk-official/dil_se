import Redis from "ioredis";

const getRedisUrl = () => {
  if (process.env.REDIS_URL) return process.env.REDIS_URL;
  throw new Error("REDIS_URL is not defined");
};

export const redis = new Redis(getRedisUrl());

/**
 * Simple Redis-based Mutex Lock for Concurrency Control
 * @param key The unique key to lock (e.g., 'queue_lock')
 * @param ttlSeconds How long to hold the lock before auto-releasing (safety valve)
 * @param fn The async function to execute while locked
 */
export async function withRedisLock<T>(
  key: string, 
  ttlSeconds: number, 
  fn: () => Promise<T>
): Promise<T> {
  const lockKey = `lock:${key}`;
  const lockValue = Date.now().toString();
  
  // FIX: Changed order to (Key, Value, "EX", TTL, "NX")
  // This matches the standard ioredis TypeScript overload
  const acquired = await redis.set(lockKey, lockValue, "EX", ttlSeconds, "NX");

  if (!acquired) {
    throw new Error("System busy, please try again shortly (Lock contention).");
  }

  try {
    return await fn();
  } finally {
    // Release lock only if it matches our value (prevent deleting someone else's lock)
    const currentValue = await redis.get(lockKey);
    if (currentValue === lockValue) {
      await redis.del(lockKey);
    }
  }
}

/**
 * Rate Limiter (Token Bucket / Fixed Window)
 * @param identifier IP or User ID
 * @param limit Max requests
 * @param windowSeconds Time window
 */
export async function rateLimit(identifier: string, limit: number = 10, windowSeconds: number = 60) {
  const key = `ratelimit:${identifier}`;
  const requests = await redis.incr(key);
  
  if (requests === 1) {
    await redis.expire(key, windowSeconds);
  }
  
  return requests <= limit;
}
