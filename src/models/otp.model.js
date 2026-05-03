const mongoose = require("mongoose")
const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "EMAIL is required"]
    },
    otpHash: {
        type: String,
        required: [true, "OTP is required"]
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "USERID is required"]
    }
})

module.exports = mongoose.model("Otp", otpSchema)