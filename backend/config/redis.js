const redis = require('redis');

let redisClient = null;

const connectRedis = async () => {
  try {
    // Only connect if Redis URL is provided
    if (!process.env.REDIS_URL) {
      console.log('⚠️  Redis URL not configured - caching disabled');
      return null;
    }

    redisClient = redis.createClient({
      url: process.env.REDIS_URL,
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis Client Error:', err);
      redisClient = null;
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis Connected Successfully');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.error('❌ Redis Connection Error:', error.message);
    console.log('⚠️  Continuing without Redis caching');
    return null;
  }
};

const getRedisClient = () => redisClient;

const isRedisConnected = () => redisClient && redisClient.isOpen;

module.exports = {
  connectRedis,
  getRedisClient,
  isRedisConnected,
};
