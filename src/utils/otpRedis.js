const { redisClient } = require("../config/redis")
const crypto = require("crypto")

const OTP_TTL = 5 * 60
const MAX_ATTEMPTS = 3

const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex")

const otpKey = (email) => `otp:${email}`
const attemptsKey = (email) => `otp:attempts:${email}`

const setOtp = async (email, otp) => {
    const otpHash = hashOtp(otp)
    await redisClient.setEx(otpKey(email), OTP_TTL, otpHash)
}

const verifyOtp = async (email, otp) => {

    const attempts = await redisClient.get(attemptsKey(email))
    if (attempts && parseInt(attempts) >= MAX_ATTEMPTS) {
        return { valid: false, reason: "TOO MANY ATTEMPTS. REQUEST A NEW OTP" }
    }

    const storedHash = await redisClient.get(otpKey(email))

    if (!storedHash) {
        return { valid: false, reason: "OTP EXPIRED OR NOT FOUND" }
    }

    const incomingHash = hashOtp(otp)

    if (incomingHash !== storedHash) {
        // Increment failed attempts
        await redisClient.incr(attemptsKey(email))
        await redisClient.expire(attemptsKey(email), OTP_TTL)
        return { valid: false, reason: "INVALID OTP" }
    }

    await redisClient.del(otpKey(email))
    await redisClient.del(attemptsKey(email))

    return { valid: true }
}

const deleteOtp = async (email) => {
    await redisClient.del(otpKey(email))
    await redisClient.del(attemptsKey(email))
}


module.exports = { setOtp, verifyOtp, deleteOtp }