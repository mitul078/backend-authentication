const { createClient } = require("redis")
const env = require("./env")

const redisClient = createClient({
    url: env.redis_url
})

redisClient.on("connect", () => console.log("REDIS CONNECTED"))
redisClient.on("error", (err) => console.error("REDIS ERROR:", err))

async function connectRedis() {
    await redisClient.connect()
}

module.exports = { redisClient, connectRedis }