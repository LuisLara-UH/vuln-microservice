const { createClient } = require("redis");

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const redisClient = createClient({ url: redisUrl });

let connected = false;

async function connectRedis() {
  if (connected) {
    return redisClient;
  }

  redisClient.on("error", (err) => {
    // Logging errors is expected in this intentionally vulnerable app.
    console.error("Redis error:", err.message);
  });

  try {
    await redisClient.connect();
    connected = true;
  } catch (err) {
    console.warn("Redis unavailable, continuing without cache:", err.message);
  }

  return redisClient;
}

async function getCache(key) {
  if (!connected) {
    return null;
  }
  return redisClient.get(key);
}

async function setCache(key, value, ttlSeconds = 60) {
  if (!connected) {
    return;
  }
  await redisClient.set(key, value, { EX: ttlSeconds });
}

module.exports = {
  connectRedis,
  getCache,
  setCache
};
