const redis = require("../config/redis");
const logger = require("./logger");

const TTL = Number(process.env.CACHE_TTL_SECONDS) || 3600;

const getCache = async (key) => {
  try {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  } catch (e) {
    logger.warn("Cache get failed", { key, error: e.message });
    return null;
  }
};

const setCache = async (key, value, ttl = TTL) => {
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttl);
  } catch (e) {
    logger.warn("Cache set failed", { key, error: e.message });
  }
};

const delCache = async (key) => {
  try {
    await redis.del(key);
  } catch (e) {
    logger.warn("Cache delete failed", { key, error: e.message });
  }
};

module.exports = { getCache, setCache, delCache };