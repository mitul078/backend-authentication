const User = require("../models/user.model")
const { error, success } = require("../utils/responseHandler")
const { generateOtp, generateOtpHtml } = require("../utils/otpHandler")
const { setOtp, verifyOtp, deleteOtp } = require("../utils/otpRedis")
const sendEmail = require("../utils/email")
const { generateTokens, verifyToken } = require("../utils/tokenHandler")
const { setRefreshToken, verifyRefreshToken, deleteRefreshToken } = require("../utils/tokenRedis")



exports.signup = async (req, res) => {
    try {

        const { email } = req.body

        if (!email) {
            return error(res, "FIELDS ARE REQUIRED", 400)
        }

        const isEmailExists = await User.findOne({ email })

        if (isEmailExists) {
            return error(res, "EMAIL IS ALREADY REGISTERED", 409)
        }

        const user = await User.create({ email })

        const otp = generateOtp()

        await setOtp(email, otp)

        const html = generateOtpHtml(otp, "Account Verification")
        await sendEmail(email, "Verify Your Account", `Your OTP is ${otp}`, html)

        return success(
            res,
            { emailId: email },
            "OTP SENT SUCCESSFULLY",
            201
        )

    } catch (err) {
        return error(res, err.message, 500)
    }
}

exports.verify_email = async (req, res) => {
    try {

        const { email, otp } = req.body

        if (!email || !otp) {
            return error(res, "FIELDS ARE REQUIRED", 400)
        }

        const { valid, reason } = await verifyOtp(email, otp)

        if (!valid) {
            return error(res, reason, 400)
        }

        const user = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { new: true }
        )

        if (!user) {
            return error(res, "USER NOT FOUND", 404)
        }

        const { accessToken, refreshToken } = generateTokens(user._id, user.email)

        await setRefreshToken(email, refreshToken)

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            sameSite: "strict",
            secure: true,
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            sameSite: "strict",
            secure: true,
            maxAge: 15 * 60 * 1000
        })

        return success(
            res,
            { email: user.email, isVerified: user.isVerified },
            "USER VERIFICATION SUCCESS",
            200
        )

    } catch (err) {
        return error(res, err.message, 500)
    }
}

exports.resend_otp = async (req, res) => {
    try {

        const { email } = req.body

        if (!email) {
            return error(res, "FIELDS ARE REQUIRED", 400)
        }

        const user = await User.findOne({ email })

        if (!user) {
            return error(res, "EMAIL NOT REGISTERED", 404)
        }

        if (user.isVerified) {
            return error(res, "EMAIL ALREADY VERIFIED", 409)
        }

        await deleteOtp(email)

        const otp = generateOtp()
        await setOtp(email, otp)

        const html = generateOtpHtml(otp, "Account Verification")
        await sendEmail(email, "Verify Account", `Your otp is ${otp}`, html)

        return success(res, { emailId: email }, "OTP RESENT SUCCESSFULLY", 200)


    } catch (err) {
        return error(res, err.message, 500)

    }
}

exports.refresh_token = async (req, res) => {
    try {

        const refreshToken = req.cookies?.refreshToken

        if (!refreshToken) {
            return error(res, "REFRESH TOKEN NOT FOUND", 401)
        }

        const decoded = verifyToken(refreshToken)
        if (!decoded) return error(res, "INVALID TOKEN", 401)

        const { valid, reason } = await verifyRefreshToken(decoded.email, refreshToken)
        if (!valid) return error(res, reason, 401)

        const { accessToken } = generateTokens(decoded.userId, decoded.email)

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            sameSite: "strict",
            secure: true,
            maxAge: 15 * 60 * 1000
        })


        return success(res, {}, "TOKEN REFRESHED", 200)


    } catch (err) {
        return error(res, err.message, 500)

    }
}

exports.signout = async (req, res) => {
    try {

        const refreshToken = req.cookies?.refreshToken

        if (!refreshToken) return error(res, "TOKEN MISSING", 401)

        const decoded = verifyToken(refreshToken)

        if (!decoded) return error(res, "TOKEN INVALID", 401)

        const { valid } = await verifyRefreshToken(decoded.email, refreshToken)
        if (!valid) {
            return error(res, "SESSION ALREADY EXPIRED", 401)
        }

        await deleteRefreshToken(decoded.email)

        res.clearCookie("accessToken")
        res.clearCookie("refreshToken")

        return success(res, {}, "SIGNOUT SUCCESSFULLY", 200)

    } catch (err) {
        return error(res, err.message, 500)

    }
}