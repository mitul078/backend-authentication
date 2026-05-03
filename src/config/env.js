require("dotenv").config()

const requiredVariables =
    [
        "MONGO_URI",
        "JWT_SECRET",
        "PORT",
        "CLIENT_SECRET",
        "CLIENT_ID",
        "GOOGLE_REFRESH_TOKEN",
        "GOOGLE_EMAIL_USER"
    ]

requiredVariables.forEach((key) => {
    const value = process.env[key];

    if (!value || value.trim() === "") {
        throw new Error(`${key} NOT EXISTS OR IS EMPTY IN ENV FILE`);
    }
});


const env = {
    mongo_uri: process.env.MONGO_URI,
    port: process.env.PORT,
    jwt_secret: process.env.JWT_SECRET,
    client_secret: process.env.CLIENT_SECRET,
    client_id: process.env.CLIENT_ID,
    google_refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    google_email_user: process.env.GOOGLE_EMAIL_USER
}

module.exports = env