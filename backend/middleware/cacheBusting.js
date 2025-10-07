/**
 * Cache Busting Middleware for File Uploads
 * 
 * This middleware ensures that uploaded files are never cached by browsers,
 * preventing issues with file updates and ensuring users always see the latest version.
 */

const cacheBustingMiddleware = (req, res, next) => {
  // Set aggressive no-cache headers for file uploads
  res.set({
    'Cache-Control': 'no-cache, no-store, must-revalidate, private',
    'Pragma': 'no-cache',
    'Expires': '0',
    'Last-Modified': new Date().toUTCString(),
    'ETag': `"${Date.now()}-${Math.random().toString(36).substr(2, 9)}"`
  });
  
  // Add cache-busting query parameter if not present
  if (!req.query.cb) {
    const cacheBuster = Date.now();
    const separator = req.url.includes('?') ? '&' : '?';
    req.url = `${req.url}${separator}cb=${cacheBuster}`;
  }
  
  next();
};

/**
 * Cache Busting for Static File Serving
 * Specifically for uploaded documents and images
 */
const staticFileCacheBusting = (req, res, next) => {
  // Only apply to file serving routes
  if (req.path.includes('/uploads/') || req.path.includes('/local-files/')) {
    // Set headers to prevent caching
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Last-Modified': new Date().toUTCString(),
      'ETag': `"${Date.now()}-${Math.random().toString(36).substr(2, 9)}"`
    });
    
    // Add timestamp to response for debugging
    res.locals.cacheBuster = Date.now();
  }
  
  next();
};

/**
 * Generate cache-busting URL for frontend use
 * Enhanced for robust file handling with unique keys and database references
 */
const generateCacheBustedUrl = (baseUrl, options = {}) => {
  if (!baseUrl) return baseUrl;
  
  const {
    fileKey = null,
    uploadedAt = null,
    useTimestamp = true,
    customParam = 't'
  } = options;
  
  let cacheBuster = '';
  
  if (useTimestamp) {
    // Use file upload timestamp if available, otherwise current timestamp
    cacheBuster = uploadedAt ? new Date(uploadedAt).getTime() : Date.now();
  } else {
    cacheBuster = Math.random().toString(36).substr(2, 9);
  }
  
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}${customParam}=${cacheBuster}`;
};

/**
 * Extract cache-busting parameters from URL
 */
const extractCacheBuster = (url) => {
  const urlObj = new URL(url, 'http://localhost');
  return {
    cb: urlObj.searchParams.get('cb'),
    v: urlObj.searchParams.get('v'),
    hasCacheBuster: urlObj.searchParams.has('cb') || urlObj.searchParams.has('v')
  };
};

module.exports = {
  cacheBustingMiddleware,
  staticFileCacheBusting,
  generateCacheBustedUrl,
  extractCacheBuster
};
