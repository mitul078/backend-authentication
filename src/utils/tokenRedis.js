const { redisClient } = require("../config/redis")
const crypto = require("crypto")

const REFRESH_TTL = 7 * 24 * 60 * 60

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex")

const refreshKey = (email) => `refresh:${email}`

const setRefreshToken = async (email, refreshToken) => {
    const tokenHash = hashToken(refreshToken)
    await redisClient.setEx(refreshKey(email), REFRESH_TTL, tokenHash)
}

const verifyRefreshToken = async (email, refreshToken) => {
    const storedHash = await redisClient.get(refreshKey(email))

    if (!storedHash) {
        return {
            valid: false,
            reason: "SESSION EXPIRED , PLEASE LOGIN"
        }
    }

    const incomingHash = hashToken(refreshToken)

    if (incomingHash !== storedHash) {
        return {
            valid: false,
            reason: "INVALID TOKEN"
        }
    }

    return { valid: true }
}

const deleteRefreshToken = async(email) => {
    await redisClient.del(refreshKey(email))
}

module.exports = { deleteRefreshToken, setRefreshToken, verifyRefreshToken }