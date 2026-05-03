const mongoose = require("mongoose")
const env = require("./env")

async function connectDB() {
    await mongoose.connect(env.mongo_uri)
        .then(() => console.log("AUTH DB CONNECTED"))
        .catch((err) => console.log(`DB error:`, err))
}

module.exports = connectDB