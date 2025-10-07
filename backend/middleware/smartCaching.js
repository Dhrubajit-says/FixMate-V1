/**
 * Smart Caching Middleware for Production-Grade File Caching
 * 
 * This middleware implements intelligent caching that:
 * - Caches files for performance
 * - Invalidates cache when files are updated
 * - Uses ETags for efficient cache validation
 * - Provides different cache strategies for different file types
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class SmartCachingService {
  constructor() {
    this.cacheRegistry = new Map(); // Track cached files and their metadata
    this.cacheStats = {
      hits: 0,
      misses: 0,
      invalidations: 0
    };
  }

  /**
   * Generate ETag for a file based on content and metadata
   * @param {string} filePath - Path to the file
   * @param {object} metadata - File metadata
   * @returns {string} - ETag value
   */
  generateETag(filePath, metadata = {}) {
    try {
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        const content = fs.readFileSync(filePath);
        const contentHash = crypto.createHash('md5').update(content).digest('hex').substring(0, 8);
        
        // Combine file stats and content hash for ETag
        const etagData = `${stats.mtime.getTime()}-${stats.size}-${contentHash}`;
        return `"${crypto.createHash('md5').update(etagData).digest('hex')}"`;
      }
    } catch (error) {
      console.warn('Error generating ETag:', error.message);
    }
    
    // Fallback ETag based on metadata
    const fallbackData = `${metadata.timestamp || Date.now()}-${metadata.version || 1}`;
    return `"${crypto.createHash('md5').update(fallbackData).digest('hex')}"`;
  }

  /**
   * Get cache headers for a file based on its type and metadata
   * @param {string} filePath - Path to the file
   * @param {object} metadata - File metadata
   * @returns {object} - Cache headers
   */
  getCacheHeaders(filePath, metadata = {}) {
    const etag = this.generateETag(filePath, metadata);
    const fileExt = path.extname(filePath).toLowerCase();
    
    // Different cache strategies for different file types
    let cacheControl, maxAge;
    
    switch (fileExt) {
      case '.pdf':
      case '.doc':
      case '.docx':
        // Documents: Cache for 1 hour, but validate with ETag
        cacheControl = 'public, max-age=3600, must-revalidate';
        maxAge = 3600;
        break;
        
      case '.jpg':
      case '.jpeg':
      case '.png':
      case '.gif':
      case '.webp':
        // Images: Cache for 24 hours, but validate with ETag
        cacheControl = 'public, max-age=86400, must-revalidate';
        maxAge = 86400;
        break;
        
      case '.svg':
        // SVG: Cache for 1 week, but validate with ETag
        cacheControl = 'public, max-age=604800, must-revalidate';
        maxAge = 604800;
        break;
        
      default:
        // Other files: Cache for 30 minutes
        cacheControl = 'public, max-age=1800, must-revalidate';
        maxAge = 1800;
    }

    return {
      'Cache-Control': cacheControl,
      'ETag': etag,
      'Last-Modified': metadata.lastModified || new Date().toUTCString(),
      'Expires': new Date(Date.now() + maxAge * 1000).toUTCString()
    };
  }

  /**
   * Check if client's cache is still valid
   * @param {object} req - Express request object
   * @param {string} etag - Current ETag
   * @param {string} lastModified - Last modified date
   * @returns {boolean} - Whether cache is valid
   */
  isCacheValid(req, etag, lastModified) {
    const clientETag = req.headers['if-none-match'];
    const clientLastModified = req.headers['if-modified-since'];
    
    // Check ETag first (more reliable)
    if (clientETag && clientETag === etag) {
      this.cacheStats.hits++;
      return true;
    }
    
    // Check Last-Modified as fallback
    if (clientLastModified && lastModified) {
      const clientDate = new Date(clientLastModified);
      const serverDate = new Date(lastModified);
      
      if (clientDate >= serverDate) {
        this.cacheStats.hits++;
        return true;
      }
    }
    
    this.cacheStats.misses++;
    return false;
  }

  /**
   * Register a file in the cache registry
   * @param {string} filePath - Path to the file
   * @param {object} metadata - File metadata
   */
  registerFile(filePath, metadata = {}) {
    const etag = this.generateETag(filePath, metadata);
    this.cacheRegistry.set(filePath, {
      etag,
      lastModified: metadata.lastModified || new Date().toISOString(),
      version: metadata.version || 1,
      registeredAt: new Date().toISOString(),
      ...metadata
    });
  }

  /**
   * Invalidate cache for a file
   * @param {string} filePath - Path to the file
   */
  invalidateFile(filePath) {
    if (this.cacheRegistry.has(filePath)) {
      this.cacheRegistry.delete(filePath);
      this.cacheStats.invalidations++;
      console.log(`🗑️ Cache invalidated for: ${filePath}`);
    }
  }

  /**
   * Invalidate cache for all files matching a pattern
   * @param {string} pattern - Pattern to match (e.g., company name)
   */
  invalidateByPattern(pattern) {
    let invalidated = 0;
    for (const [filePath, metadata] of this.cacheRegistry.entries()) {
      if (filePath.includes(pattern) || metadata.companyName?.includes(pattern)) {
        this.cacheRegistry.delete(filePath);
        invalidated++;
      }
    }
    this.cacheStats.invalidations += invalidated;
    console.log(`🗑️ Cache invalidated for ${invalidated} files matching pattern: ${pattern}`);
  }

  /**
   * Get cache statistics
   * @returns {object} - Cache statistics
   */
  getStats() {
    const total = this.cacheStats.hits + this.cacheStats.misses;
    const hitRate = total > 0 ? (this.cacheStats.hits / total * 100).toFixed(2) : 0;
    
    return {
      ...this.cacheStats,
      total,
      hitRate: `${hitRate}%`,
      registeredFiles: this.cacheRegistry.size
    };
  }

  /**
   * Clean up old cache entries
   * @param {number} maxAge - Maximum age in milliseconds (default: 7 days)
   */
  cleanup(maxAge = 7 * 24 * 60 * 60 * 1000) {
    const cutoff = new Date(Date.now() - maxAge);
    let cleaned = 0;
    
    for (const [filePath, metadata] of this.cacheRegistry.entries()) {
      if (new Date(metadata.registeredAt) < cutoff) {
        this.cacheRegistry.delete(filePath);
        cleaned++;
      }
    }
    
    console.log(`🧹 Cleaned up ${cleaned} old cache entries`);
    return cleaned;
  }
}

// Singleton instance
const smartCachingService = new SmartCachingService();

/**
 * Smart caching middleware for file serving
 */
const smartCachingMiddleware = (req, res, next) => {
  // Only apply to file serving routes
  if (req.path.includes('/uploads/') || req.path.includes('/local-files/')) {
    const originalSend = res.send;
    const originalSendFile = res.sendFile;
    
    // Override res.send to add cache headers
    res.send = function(data) {
      if (typeof data === 'string' && data.includes('uploads/')) {
        // This is likely a file URL, add cache headers
        const headers = smartCachingService.getCacheHeaders(req.path);
        res.set(headers);
      }
      return originalSend.call(this, data);
    };
    
    // Override res.sendFile to add cache headers
    res.sendFile = function(filePath, options, callback) {
      const headers = smartCachingService.getCacheHeaders(filePath, options?.metadata);
      
      // Check if client cache is valid
      if (smartCachingService.isCacheValid(req, headers.ETag, headers['Last-Modified'])) {
        return res.status(304).end(); // Not Modified
      }
      
      // Register file in cache registry
      smartCachingService.registerFile(filePath, options?.metadata);
      
      // Set cache headers
      res.set(headers);
      
      return originalSendFile.call(this, filePath, options, callback);
    };
  }
  
  next();
};

/**
 * Cache invalidation middleware
 * Call this when files are updated
 */
const invalidateCacheMiddleware = (req, res, next) => {
  // Add invalidation method to response
  res.invalidateFileCache = (filePath) => {
    smartCachingService.invalidateFile(filePath);
  };
  
  res.invalidateCacheByPattern = (pattern) => {
    smartCachingService.invalidateByPattern(pattern);
  };
  
  next();
};

/**
 * Cache statistics endpoint
 */
const getCacheStats = (req, res) => {
  res.json({
    success: true,
    stats: smartCachingService.getStats()
  });
};

/**
 * Manual cache cleanup endpoint
 */
const cleanupCache = (req, res) => {
  const maxAge = parseInt(req.query.maxAge) || 7 * 24 * 60 * 60 * 1000; // 7 days default
  const cleaned = smartCachingService.cleanup(maxAge);
  
  res.json({
    success: true,
    message: `Cleaned up ${cleaned} cache entries`,
    stats: smartCachingService.getStats()
  });
};

module.exports = {
  smartCachingMiddleware,
  invalidateCacheMiddleware,
  smartCachingService,
  getCacheStats,
  cleanupCache
};
