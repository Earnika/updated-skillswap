const { getRedisClient, isRedisConnected } = require('../config/redis');

/**
 * Cache middleware for GET requests
 * @param {number} ttl - Time to live in seconds
 */
const cache = (ttl = 300) => {
  return async (req, res, next) => {
    // Skip caching if Redis is not connected
    if (!isRedisConnected()) {
      return next();
    }

    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    try {
      const redisClient = getRedisClient();
      const key = `cache:${req.originalUrl}`;

      // Try to get cached data
      const cachedData = await redisClient.get(key);

      if (cachedData) {
        console.log(`✅ Cache HIT: ${key}`);
        return res.json(JSON.parse(cachedData));
      }

      console.log(`❌ Cache MISS: ${key}`);

      // Store original res.json function
      const originalJson = res.json.bind(res);

      // Override res.json to cache the response
      res.json = (data) => {
        // Cache the response
        redisClient
          .setEx(key, ttl, JSON.stringify(data))
          .catch((err) => console.error('Redis cache error:', err));

        // Send the response
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
};

/**
 * Invalidate cache by pattern
 * @param {string} pattern - Redis key pattern to invalidate
 */
const invalidateCache = async (pattern) => {
  if (!isRedisConnected()) {
    return;
  }

  try {
    const redisClient = getRedisClient();
    const keys = await redisClient.keys(pattern);

    if (keys.length > 0) {
      await redisClient.del(keys);
      console.log(`🗑️  Invalidated ${keys.length} cache keys matching: ${pattern}`);
    }
  } catch (error) {
    console.error('Cache invalidation error:', error);
  }
};

module.exports = {
  cache,
  invalidateCache,
};
