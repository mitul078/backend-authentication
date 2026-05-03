// middlewares/errorMiddleware.js
const { sendError } = require("../utils/responseHandler");

const globalErrorHandler = (err, req, res, next) => {
    console.error(err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    sendError(res, message, statusCode, err.errors || null);
};

module.exports = globalErrorHandler;