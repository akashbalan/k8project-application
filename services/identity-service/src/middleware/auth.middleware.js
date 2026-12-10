// // services/identity-service/src/middleware/auth.middleware.js

// const jwt = require('jsonwebtoken');

// // Middleware to check if a user is authenticated (has a valid JWT)
// exports.authenticate = (req, res, next) => {
//     // 1. Get the token from the header
//     const token = req.header('x-auth-token');

//     if (!token) {
//         return res.status(401).json({ msg: 'No token, authorization denied.' });
//     }

//     try {
//         // 2. Verify token
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
//         // 3. Attach user payload (id, role) to the request object
//         req.user = decoded.user;
//         next();
//     } catch (err) {
//         res.status(401).json({ msg: 'Token is not valid.' });
//     }
// };

// // Middleware to check if the authenticated user has a required role
// exports.authorize = (roles = []) => {
//     // roles argument is an array of allowed roles (e.g., ['ORGANIZER'])
//     if (typeof roles === 'string') {
//         roles = [roles];
//     }

//     return (req, res, next) => {
//         // req.user must be set by the authenticate middleware first
//         if (!req.user || !req.user.role) {
//              return res.status(401).json({ msg: 'Authentication missing user role information.' });
//         }
        
//         // Check if the user's role is in the list of allowed roles
//         if (roles.length && !roles.includes(req.user.role)) {
//             // User role is not authorized
//             return res.status(403).json({ msg: 'Forbidden: You do not have the required permissions.' });
//         }

//         // Role is authorized
//         next();
//     };
// };