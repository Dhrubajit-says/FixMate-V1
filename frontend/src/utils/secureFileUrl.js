/**
 * Secure File URL Utility
 * Production-grade file URL handling with security controls
 * Supports both public and private buckets with signed URL generation
 */

// Environment-based configuration
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'https://nkgbolrmuifaabdvejdo.supabase.co';
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001';

// Configuration for private vs public buckets
const BUCKET_CONFIG = {
  'vendor-licenses': { isPrivate: true },
  'vendor-insurance': { isPrivate: true },
  'vendor-portfolio': { isPrivate: false }, // Portfolio can be public
  'vendor-documents': { isPrivate: true },
  'vendor-tax-forms': { isPrivate: true },
  'vendor-additional-documents': { isPrivate: true }
};

// Cache for signed URLs to reduce API calls
const signedUrlCache = new Map();
const CACHE_DURATION = 3000000; // 50 minutes (signed URLs expire in 60 minutes)

/**
 * Sanitize file path to prevent path traversal attacks
 * @param {string} filePath - File path to sanitize
 * @returns {string} - Sanitized file path
 */
const sanitizeFilePath = (filePath) => {
  if (!filePath || typeof filePath !== 'string') {
    return '';
  }
  
  // Remove any path traversal attempts
  return filePath
    .replace(/\.\./g, '') // Remove .. sequences
    .replace(/[^a-zA-Z0-9._/-]/g, '') // Keep only safe characters
    .replace(/\/+/g, '/') // Remove multiple slashes
    .replace(/^\//, ''); // Remove leading slash
};

/**
 * Validate file type based on extension
 * @param {string} filePath - File path to validate
 * @param {string} expectedType - Expected document type
 * @returns {boolean} - Whether file type is valid
 */
const validateFileType = (filePath, expectedType) => {
  const allowedTypes = {
    'business_license': ['.pdf', '.jpg', '.jpeg', '.png'],
    'insurance_certificate': ['.pdf', '.jpg', '.jpeg', '.png'],
    'portfolio_images': ['.jpg', '.jpeg', '.png', '.webp'],
    'tax_forms': ['.pdf', '.jpg', '.jpeg', '.png'],
    'additional_documents': ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']
  };
  
  const extension = filePath.toLowerCase().substring(filePath.lastIndexOf('.'));
  const allowed = allowedTypes[expectedType] || [];
  
  return allowed.includes(extension);
};

/**
 * Extract bucket name and file path from a Supabase URL
 * @param {string} url - Full Supabase URL
 * @returns {object|null} - Object with bucketName and filePath, or null if invalid
 */
const parseSupabaseUrl = (url) => {
  try {
    // Handle both public and authenticated URL formats
    const publicMatch = url.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    const authenticatedMatch = url.match(/\/storage\/v1\/object\/authenticated\/([^/]+)\/(.+)$/);
    const signMatch = url.match(/\/storage\/v1\/object\/sign\/([^/]+)\/(.+)\?/);
    
    if (publicMatch) {
      return { bucketName: publicMatch[1], filePath: publicMatch[2] };
    } else if (authenticatedMatch) {
      return { bucketName: authenticatedMatch[1], filePath: authenticatedMatch[2] };
    } else if (signMatch) {
      return { bucketName: signMatch[1], filePath: signMatch[2] };
    }
    
    return null;
  } catch (error) {
    console.error('Error parsing Supabase URL:', error);
    return null;
  }
};

/**
 * Get authentication token from localStorage
 * @returns {string|null} - Auth token or null
 */
const getAuthToken = () => {
  try {
    return localStorage.getItem('adminToken') || localStorage.getItem('vendorToken');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

/**
 * Generate signed URL for private bucket by calling backend API
 * @param {string} bucketName - Bucket name
 * @param {string} filePath - File path within bucket
 * @returns {Promise<string|null>} - Signed URL or null if failed
 */
const generateSignedUrl = async (bucketName, filePath) => {
  try {
    // Check cache first
    const cacheKey = `${bucketName}/${filePath}`;
    const cached = signedUrlCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('✅ Using cached signed URL');
      return cached.url;
    }
    
    // Get auth token
    const token = getAuthToken();
    if (!token) {
      console.warn('⚠️ No auth token available for signed URL generation');
      return null;
    }
    
    // Call backend API to generate signed URL
    const response = await fetch(`${API_BASE_URL}/api/vendor-applications/admin/generate-signed-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        bucketName,
        filePath,
        expiresIn: 3600 // 1 hour
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to generate signed URL:', errorData.message);
      return null;
    }
    
    const data = await response.json();
    if (data.success && data.data.signedUrl) {
      // Cache the signed URL
      signedUrlCache.set(cacheKey, {
        url: data.data.signedUrl,
        timestamp: Date.now()
      });
      
      console.log('🔐 Generated signed URL for private bucket');
      return data.data.signedUrl;
    }
    
    return null;
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return null;
  }
};

/**
 * Generate secure file URL with proper validation
 * For private buckets, this returns a promise that resolves to a signed URL
 * For public buckets, this returns a direct public URL
 * @param {string} fileKey - File key from database
 * @param {string} documentType - Type of document
 * @param {string} bucketName - Supabase bucket name
 * @returns {Promise<string|null>|string|null} - Secure file URL or null if invalid
 */
export const generateSecureFileUrl = async (fileKey, documentType, bucketName) => {
  try {
    // Validate inputs
    if (!fileKey || !documentType || !bucketName) {
      console.warn('Invalid parameters for file URL generation');
      return null;
    }
    
    // If it's already a full URL, check if it needs to be converted to signed URL
    if (fileKey.startsWith('http')) {
      const parsed = parseSupabaseUrl(fileKey);
      if (parsed && BUCKET_CONFIG[parsed.bucketName]?.isPrivate) {
        // It's a public URL for a private bucket - generate signed URL
        console.log(`🔄 Converting public URL to signed URL for private bucket: ${parsed.bucketName}`);
        return await generateSignedUrl(parsed.bucketName, parsed.filePath);
      }
      // It's already a valid URL (could be signed or public bucket)
      return fileKey;
    }
    
    // Sanitize file path
    const sanitizedPath = sanitizeFilePath(fileKey);
    if (!sanitizedPath) {
      console.warn('File path sanitization failed');
      return null;
    }
    
    // Validate file type
    if (!validateFileType(sanitizedPath, documentType)) {
      console.warn(`Invalid file type for ${documentType}: ${sanitizedPath}`);
      return null;
    }
    
    // Check if bucket is private
    const bucketConfig = BUCKET_CONFIG[bucketName];
    if (bucketConfig && bucketConfig.isPrivate) {
      // Generate signed URL for private bucket
      console.log(`🔐 Generating signed URL for private bucket: ${bucketName}`);
      return await generateSignedUrl(bucketName, sanitizedPath);
    }
    
    // Generate public URL for public bucket
    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucketName}/${sanitizedPath}`;
    console.log(`📂 Using public URL for public bucket: ${bucketName}`);
    return publicUrl;
    
  } catch (error) {
    console.error('Error generating secure file URL:', error);
    return null;
  }
};

/**
 * Get document URL with proper bucket mapping
 * @param {string} fileKey - File key from database
 * @param {string} documentType - Type of document
 * @returns {Promise<string|null>} - Secure file URL or null
 */
export const getDocumentUrl = async (fileKey, documentType) => {
  // Map document types to bucket names
  // Each document type now has its own dedicated bucket for better maintainability
  const bucketMapping = {
    'business_license': 'vendor-licenses',
    'insurance_certificate': 'vendor-insurance',
    'portfolio_images': 'vendor-portfolio',
    // Using dedicated buckets for tax forms and additional documents
    'tax_forms': 'vendor-tax-forms',
    'additional_documents': 'vendor-additional-documents'
  };
  
  const bucketName = bucketMapping[documentType];
  if (!bucketName) {
    console.warn(`Unknown document type: ${documentType}`);
    return null;
  }
  
  return await generateSecureFileUrl(fileKey, documentType, bucketName);
};

/**
 * Check if URL is already a full HTTP URL
 * @param {string} url - URL to check
 * @returns {boolean} - Whether URL is already complete
 */
export const isFullUrl = (url) => {
  return url && (url.startsWith('http://') || url.startsWith('https://'));
};

/**
 * Get secure file URL with fallback handling
 * @param {string|object} fileData - File data (string or object with url property)
 * @param {string} documentType - Type of document
 * @returns {Promise<string|null>} - Secure file URL or null
 */
export const getSecureFileUrl = async (fileData, documentType) => {
  try {
    // Handle different data formats
    let fileKey;
    if (typeof fileData === 'string') {
      fileKey = fileData;
    } else if (fileData && fileData.url) {
      fileKey = fileData.url;
    } else if (fileData && fileData.fileKey) {
      fileKey = fileData.fileKey;
    } else {
      console.warn('Invalid file data format');
      return null;
    }
    
    // If it's already a full URL, check if it needs signed URL conversion
    if (isFullUrl(fileKey)) {
      const parsed = parseSupabaseUrl(fileKey);
      if (parsed && BUCKET_CONFIG[parsed.bucketName]?.isPrivate) {
        // It's a public URL for a private bucket - generate signed URL
        return await generateSignedUrl(parsed.bucketName, parsed.filePath);
      }
      // It's already a valid URL (could be signed or public bucket)
      return fileKey;
    }
    
    // Generate secure URL
    return await getDocumentUrl(fileKey, documentType);
    
  } catch (error) {
    console.error('Error getting secure file URL:', error);
    return null;
  }
};

/**
 * Validate and sanitize portfolio images array
 * @param {any} portfolioImages - Portfolio images data
 * @returns {Promise<Array>} - Sanitized array of image URLs
 */
export const sanitizePortfolioImages = async (portfolioImages) => {
  try {
    // Parse if it's a JSON string
    let images = portfolioImages;
    if (typeof portfolioImages === 'string') {
      images = JSON.parse(portfolioImages || '[]');
    }
    
    // Ensure it's an array
    if (!Array.isArray(images)) {
      return [];
    }
    
    // Sanitize each image (in parallel for better performance)
    const promises = images.map(image => getSecureFileUrl(image, 'portfolio_images'));
    const urls = await Promise.all(promises);
    
    return urls.filter(url => url !== null);
      
  } catch (error) {
    console.error('Error sanitizing portfolio images:', error);
    return [];
  }
};

/**
 * Validate and sanitize additional documents array
 * @param {any} additionalDocuments - Additional documents data
 * @returns {Promise<Array>} - Sanitized array of document URLs
 */
export const sanitizeAdditionalDocuments = async (additionalDocuments) => {
  try {
    // Parse if it's a JSON string
    let documents = additionalDocuments;
    if (typeof additionalDocuments === 'string') {
      documents = JSON.parse(additionalDocuments || '[]');
    }
    
    // Ensure it's an array
    if (!Array.isArray(documents)) {
      return [];
    }
    
    // Sanitize each document (in parallel for better performance)
    const promises = documents.map(doc => getSecureFileUrl(doc, 'additional_documents'));
    const urls = await Promise.all(promises);
    
    return urls.filter(url => url !== null);
      
  } catch (error) {
    console.error('Error sanitizing additional documents:', error);
    return [];
  }
};
