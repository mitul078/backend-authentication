const crypto = require("crypto")

const generateOtp = (length = 4) => {
    const otp = crypto.randomInt(10 ** (length - 1), 10 ** length).toString();
    return otp
};

const generateOtpHtml = (otp, purpose = "verification") => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>OTP Email</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f4f7; font-family: Arial, sans-serif;">

        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7; padding: 40px 0;">
            <tr>
                <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:8px; overflow:hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">

                        <!-- Header -->
                        <tr>
                            <td style="background-color:#4F46E5; padding: 32px; text-align:center;">
                                <h1 style="margin:0; color:#ffffff; font-size:24px; font-weight:700; letter-spacing:1px;">
                                    Your OTP Code
                                </h1>
                            </td>
                        </tr>

                        <!-- Body -->
                        <tr>
                            <td style="padding: 40px 48px;">
                                <p style="margin:0 0 16px; font-size:16px; color:#374151;">Hi there,</p>
                                <p style="margin:0 0 32px; font-size:15px; color:#6B7280; line-height:1.6;">
                                    Use the OTP below for your <strong style="color:#111827;">${purpose}</strong>. 
                                    This code is valid for <strong style="color:#111827;">10 minutes</strong> and 
                                    should not be shared with anyone.
                                </p>

                                <!-- OTP Box -->
                                <div style="background-color:#F3F4F6; border-radius:8px; padding: 28px; text-align:center; margin-bottom:32px;">
                                    <p style="margin:0 0 8px; font-size:13px; color:#9CA3AF; letter-spacing:2px; text-transform:uppercase;">
                                        One-Time Password
                                    </p>
                                    <p style="margin:0; font-size:42px; font-weight:700; letter-spacing:12px; color:#4F46E5;">
                                        ${otp}
                                    </p>
                                </div>

                                <p style="margin:0; font-size:13px; color:#9CA3AF; line-height:1.6;">
                                    If you didn't request this, please ignore this email or contact support 
                                    if you have concerns.
                                </p>
                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="background-color:#F9FAFB; padding: 24px 48px; text-align:center; border-top: 1px solid #E5E7EB;">
                                <p style="margin:0; font-size:12px; color:#9CA3AF;">
                                    &copy; ${new Date().getFullYear()} Your App Name. All rights reserved.
                                </p>
                            </td>
                        </tr>

                    </table>
                </td>
            </tr>
        </table>

    </body>
    </html>
    `;
};

module.exports = { generateOtp, generateOtpHtml };