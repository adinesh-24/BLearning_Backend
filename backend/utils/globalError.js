const globalError = (err, req, res, next) => {
    console.error('ERROR STACK:', err);
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message,
        statusCode: err.statusCode
    });
};

module.exports = globalError;
