const app = require("./src/app")
const connectDB = require("./src/config/db")
const env = require("./src/config/env")
const { connectRedis } = require("./src/config/redis")

connectDB()
connectRedis()

app.listen(env.port , () => {
    console.log(`AUTH SERVER RUN AT ${env.port}`)
})