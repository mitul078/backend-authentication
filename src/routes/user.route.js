const express = require("express")
const { signup, verify_email } = require("../controllers/user.controller")
const router = express.Router()

router.post("/signup", signup)
router.post("/verify_email", verify_email)

module.exports = router