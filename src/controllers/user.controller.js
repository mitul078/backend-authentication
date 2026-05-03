const User = require("../models/user.model")
const Otp = require("../models/otp.model")
const { error, success } = require("../utils/responseHandler")
const { generateOtp, generateOtpHtml } = require("../utils/otpHandler")
const crypto = require("crypto")
const sendEmail = require("../utils/email")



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

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex")

        await Otp.create({
            email,
            otpHash,
            userId: user._id
        })

        const html = generateOtpHtml(otp, "Account Verification")
        await sendEmail(email, "Verify Your Account", `Your OTP is ${otp}`, html)


        return success(
            res,
            data = {
                emailId: email,
            },
            "OTP SEND SUCCESSFULLY",
            201)

    } catch (err) {
        return error(res, err.message, 500)
    }
}

exports.verify_email = async (req, res) => {
    try {

        const { email, otp } = req.body

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex")

        const otpDoc = await Otp.findOne({ email, otpHash })

        if (!otpDoc) {
            return error(res, "INVALID OTP", 400)
        }

        const user = await User.findByIdAndUpdate(otpDoc.userId, {
            isVerified: true
        }, { new: true })

        await Otp.deleteMany({
            email
        })

        return success(res, { email: user.email, isVerified: user.isVerified }, "USER Verification Success", 200)

    } catch (err) {
        return error(res, err.message, 500)
    }
}