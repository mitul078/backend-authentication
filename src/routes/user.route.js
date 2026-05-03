const express = require("express")
const { signup, verify_email, resend_otp, refresh_token, signout } = require("../controllers/user.controller")
const router = express.Router()

router.post("/signup", signup)
router.post("/verify_email", verify_email)
router.post("/resend_otp", resend_otp)
router.post("/refresh_token" , refresh_token)
router.post("/signout" , signout)

module.exports = router