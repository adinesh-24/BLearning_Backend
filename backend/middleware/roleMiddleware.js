const AppError = require('../utils/AppError');

module.exports = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.user) {
            return next(new AppError("Not authenticated, please login", 401));
        }

        // STEP 2: Authorization check (Role-based access)
        const userRole = req.user.user.role;
        const normalizedRoles = roles.map(r => r.toLowerCase());

        if (!userRole || !normalizedRoles.includes(userRole.toLowerCase())) {
            return next(new AppError("Forbidden: You don't have permission to access this resource", 403));
        }

        next();
    };
};
