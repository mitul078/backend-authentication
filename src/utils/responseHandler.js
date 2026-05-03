const success = (res, data = null, message = "Success", statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        statusCode,
        message,
        data,
        timestamp: new Date().toISOString(),
    });
};

const error = (res, message = "Something went wrong", statusCode = 500, errors = null) => {
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        errors,
        timestamp: new Date().toISOString(),
    });
};

module.exports = { success, error };