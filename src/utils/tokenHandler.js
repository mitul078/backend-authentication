const jwt = require("jsonwebtoken")
const env = require("../config/env")

const generateTokens = (userId, email) => {

    const accessToken = jwt.sign(
        { userId, email },
        env.jwt_secret,
        { expiresIn: "15m" }
    )

    const refreshToken = jwt.sign(
        { userId, email },
        env.jwt_secret,
        { expiresIn: "7d" }
    )

    return { accessToken, refreshToken }
}


const verifyToken = (token) => {
    try {
        return jwt.verify(token, env.jwt_secret)
    } catch (err) {
        return null
    }
}


module.exports = { generateTokens, verifyToken }