const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return next(new AppError("No token provided", 401));
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        console.log("Decoded User:", decoded);
        next();
    } catch (error) {
        console.error("Token verification failed:", error.name, error.message);
        return next(new AppError(`Invalid token: ${error.message}`, 401));
    }
};

module.exports = verifyToken;
