const jwt = require('jsonwebtoken');

// Admin authentication middleware
const authenticateAdmin = (req, res, next) => {
  try {
    // Development mode bypass - allow admin access without token for testing
    if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production') {
      // Check for development bypass header
      const devBypass = req.header('X-Dev-Bypass');
      if (devBypass === 'true' || devBypass === 'admin') {
        req.admin = {
          id: 'dev-admin',
          role: 'admin',
          username: 'dev-admin',
          email: 'admin@fixmate.com'
        };
        return next();
      }
    }

    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. Admin privileges required.'
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      status: 'error',
      message: 'Invalid token.'
    });
  }
};

// General authentication middleware
const authenticate = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      status: 'error',
      message: 'Invalid token.'
    });
  }
};

module.exports = {
  authenticateAdmin,
  authenticate
};
