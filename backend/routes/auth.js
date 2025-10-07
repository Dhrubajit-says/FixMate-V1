const express = require('express');
const jwt = require('jsonwebtoken');
const { authenticateAdmin } = require('../middleware/auth');
const router = express.Router();

// Token validation endpoint
router.get('/validate', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'No token provided'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Check if token is expired
      if (decoded.exp && decoded.exp < Date.now() / 1000) {
        return res.status(401).json({
          status: 'error',
          message: 'Token expired'
        });
      }

      res.status(200).json({
        status: 'success',
        message: 'Token is valid',
        data: {
          user: {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
          }
        }
      });
    } catch (jwtError) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token'
      });
    }
  } catch (error) {
    console.error('Token validation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Token validation failed'
    });
  }
});

// User authentication routes
router.post('/login', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'User auth endpoint - to be implemented'
  });
});

router.post('/register', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'User registration endpoint - to be implemented'
  });
});

module.exports = router;
