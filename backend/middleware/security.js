const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');

// Rate limiting for vendor applications
const vendorApplicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 3 requests per windowMs
  message: {
    success: false,
    message: 'Too many vendor applications submitted from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admin users
    return req.admin && req.admin.id;
  }
});

// Rate limiting for admin operations
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many admin requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// File upload security middleware
const fileUploadSecurity = (req, res, next) => {
  // Check for suspicious file patterns
  if (req.files) {
    const suspiciousPatterns = [
      /\.exe$/i,
      /\.bat$/i,
      /\.cmd$/i,
      /\.scr$/i,
      /\.pif$/i,
      /\.vbs$/i,
      /\.js$/i,
      /\.jar$/i,
      /\.php$/i,
      /\.asp$/i,
      /\.jsp$/i
    ];

    for (const field in req.files) {
      const files = Array.isArray(req.files[field]) ? req.files[field] : [req.files[field]];
      
      for (const file of files) {
        // Check file extension
        const hasSuspiciousExtension = suspiciousPatterns.some(pattern => 
          pattern.test(file.originalname)
        );
        
        if (hasSuspiciousExtension) {
          return res.status(400).json({
            success: false,
            message: 'File type not allowed for security reasons',
            error: 'SUSPICIOUS_FILE_TYPE'
          });
        }

        // Check file size (additional check beyond multer)
        if (file.size > 25 * 1024 * 1024) {
          return res.status(400).json({
            success: false,
            message: 'File too large',
            error: 'FILE_TOO_LARGE'
          });
        }

        // Check for empty files
        if (file.size === 0) {
          return res.status(400).json({
            success: false,
            message: 'Empty files are not allowed',
            error: 'EMPTY_FILE'
          });
        }

        // Basic file content validation
        const allowedMimeTypes = [
          'image/jpeg',
          'image/jpg', 
          'image/png',
          'image/webp',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (!allowedMimeTypes.includes(file.mimetype)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid file type',
            error: 'INVALID_MIME_TYPE'
          });
        }
      }
    }
  }

  next();
};

// Input validation and sanitization
const inputSanitization = (req, res, next) => {
  // Sanitize request body
  if (req.body) {
    // Remove any keys that start with $ or contain .
    req.body = mongoSanitize.sanitize(req.body);
    
    // XSS protection
    if (typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
    }
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = mongoSanitize.sanitize(req.query);
    req.query = sanitizeObject(req.query);
  }

  next();
};

// Recursive object sanitization
const sanitizeObject = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  const sanitized = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];
      if (typeof value === 'string') {
        // Basic XSS protection - remove script tags and dangerous attributes
        sanitized[key] = value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      } else if (typeof value === 'object') {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
  }
  return sanitized;
};

// Security headers middleware
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      manifestSrc: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
});

// IP whitelist for admin operations (optional)
const adminIPWhitelist = (allowedIPs = []) => {
  return (req, res, next) => {
    if (allowedIPs.length === 0) {
      return next(); // No whitelist configured
    }

    const clientIP = req.ip || req.connection.remoteAddress;
    
    if (allowedIPs.includes(clientIP)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Access denied from this IP address',
      error: 'IP_NOT_WHITELISTED'
    });
  };
};

// Request logging for security monitoring
const securityLogger = (req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      adminUser: req.admin ? req.admin.id : null
    };

    // Log suspicious activities
    if (res.statusCode >= 400) {
      console.warn('⚠️ Security Event:', logData);
    } else {
      console.log('📝 Request:', logData);
    }
  });

  next();
};

// Validate file upload request
const validateFileUpload = (req, res, next) => {
  // Allow requests without files for now (files are optional)
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(); // Skip file validation if no files
  }

  // Check total file size
  let totalSize = 0;
  for (const field in req.files) {
    const files = Array.isArray(req.files[field]) ? req.files[field] : [req.files[field]];
    totalSize += files.reduce((sum, file) => sum + file.size, 0);
  }

  const maxTotalSize = 100 * 1024 * 1024; // 100MB total
  if (totalSize > maxTotalSize) {
    return res.status(400).json({
      success: false,
      message: 'Total file size exceeds limit',
      error: 'TOTAL_SIZE_EXCEEDED'
    });
  }

  next();
};

// CSRF protection for state-changing operations
const csrfProtection = (req, res, next) => {
  // Skip CSRF for GET requests
  if (req.method === 'GET') {
    return next();
  }

  // Check for CSRF token in headers
  const csrfToken = req.get('X-CSRF-Token') || req.body._csrf;
  const sessionToken = req.session?.csrfToken;

  if (!csrfToken || !sessionToken || csrfToken !== sessionToken) {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token',
      error: 'CSRF_TOKEN_INVALID'
    });
  }

  next();
};

module.exports = {
  vendorApplicationLimiter,
  adminLimiter,
  fileUploadSecurity,
  inputSanitization,
  securityHeaders,
  adminIPWhitelist,
  securityLogger,
  validateFileUpload,
  csrfProtection
};
