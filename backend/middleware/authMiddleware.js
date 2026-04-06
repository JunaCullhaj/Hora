// Authentication Middleware - JWT token verification and user attachment
const jwt = require('jsonwebtoken'); // JWT library for token verification
const User = require('../models/User'); // User model for database lookup

// Middleware function to authenticate requests using JWT tokens
// Verifies token from Authorization header and attaches user to request
// @param {Object} req - Express request object
// @param {Object} res - Express response object
// @param {Function} next - Express next middleware function
const authMiddleware = async (req, res, next) => {
  try {
    // Extract Authorization header from request
    const authHeader = req.header('Authorization');
    
    // Check if Authorization header exists and starts with 'Bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        message: 'No token provided, authorization denied' 
      });
    }

    // Extract token from "Bearer TOKEN" format (remove 'Bearer ' prefix)
    const token = authHeader.substring(7);

    // Ensure token exists after extraction
    if (!token) {
      return res.status(401).json({ 
        message: 'No token provided, authorization denied' 
      });
    }

    try {
      // Verify JWT token using secret key from environment
      const decoded = jwt.verify(
        token, 
        process.env.JWT_SECRET // JWT secret must be set in environment variables
      );
      
      // Find user in database using decoded userId from token
      const user = await User.findById(decoded.userId).select('-password'); // Exclude password field
      
      // Check if user exists
      if (!user) {
        return res.status(401).json({ 
          message: 'Token is not valid, user not found' 
        });
      }

      // Attach authenticated user to request object for use in route handlers
      req.user = user;
      next(); // Continue to next middleware/route handler
    } catch (error) {
      // Token verification failed (expired, malformed, etc.)
      return res.status(401).json({ 
        message: 'Token is not valid' 
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error); // Log unexpected errors
    res.status(500).json({ 
      message: 'Server error in authentication' 
    });
  }
};

// Optional authentication middleware - doesn't fail if no token provided
// Useful for routes that work with or without authentication
// @param {Object} req - Express request object
// @param {Object} res - Express response object
// @param {Function} next - Express next middleware function
const optionalAuth = async (req, res, next) => {
  try {
    // Extract Authorization header from request
    const authHeader = req.header('Authorization');
    
    // Check if Authorization header exists and starts with 'Bearer '
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Extract token from "Bearer TOKEN" format
      const token = authHeader.substring(7);
      
      // Verify token exists after extraction
      if (token) {
        try {
          // Verify JWT token using secret key from environment
          const decoded = jwt.verify(
            token, 
            process.env.JWT_SECRET // JWT secret must be set in environment variables
          );
          
          // Find user in database using decoded userId from token
          const user = await User.findById(decoded.userId).select('-password'); // Exclude password field
          
          // If user exists, attach to request object
          if (user) {
            req.user = user;
          }
        } catch (error) {
          // Token verification failed, but continue without authentication
          // This is optional auth, so we don't fail the request
          console.log('Optional auth: Invalid token'); // Log for debugging
        }
      }
    }
    
    // Always continue to next middleware/route handler
    // Request may or may not have req.user attached
    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error); // Log unexpected errors
    next(); // Continue even on error (optional auth)
  }
};

// Export middleware functions for use in routes
// authMiddleware: Required authentication (fails without valid token)
// optionalAuth: Optional authentication (continues without token)
// requireAuth: Alias for authMiddleware (for clarity in route definitions)
module.exports = { authMiddleware, optionalAuth, requireAuth: authMiddleware };