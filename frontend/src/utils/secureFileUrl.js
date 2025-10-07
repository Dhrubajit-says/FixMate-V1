/**
 * Secure File URL Utility
 * Production-grade file URL handling with security controls
 */

// Environment-based configuration
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'https://nkgbolrmuifaabdvejdo.supabase.co';
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001';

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
 * Generate secure file URL with proper validation
 * @param {string} fileKey - File key from database
 * @param {string} documentType - Type of document
 * @param {string} bucketName - Supabase bucket name
 * @returns {string|null} - Secure file URL or null if invalid
 */
export const generateSecureFileUrl = (fileKey, documentType, bucketName) => {
  try {
    // Validate inputs
    if (!fileKey || !documentType || !bucketName) {
      console.warn('Invalid parameters for file URL generation');
      return null;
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
    
    // Generate secure URL
    const secureUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucketName}/${sanitizedPath}`;
    
    return secureUrl;
    
  } catch (error) {
    console.error('Error generating secure file URL:', error);
    return null;
  }
};

/**
 * Get document URL with proper bucket mapping
 * @param {string} fileKey - File key from database
 * @param {string} documentType - Type of document
 * @returns {string|null} - Secure file URL or null
 */
export const getDocumentUrl = (fileKey, documentType) => {
  // Map document types to bucket names
  const bucketMapping = {
    'business_license': 'vendor-licenses',
    'insurance_certificate': 'vendor-insurance',
    'portfolio_images': 'vendor-portfolio',
    'tax_forms': 'vendor-documents',
    'additional_documents': 'vendor-documents'
  };
  
  const bucketName = bucketMapping[documentType];
  if (!bucketName) {
    console.warn(`Unknown document type: ${documentType}`);
    return null;
  }
  
  return generateSecureFileUrl(fileKey, documentType, bucketName);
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
 * @returns {string|null} - Secure file URL or null
 */
export const getSecureFileUrl = (fileData, documentType) => {
  try {
    // Handle different data formats
    let fileKey;
    if (typeof fileData === 'string') {
      fileKey = fileData;
    } else if (fileData && fileData.url) {
      // If it's already a full URL, return it
      if (isFullUrl(fileData.url)) {
        return fileData.url;
      }
      fileKey = fileData.url;
    } else if (fileData && fileData.fileKey) {
      fileKey = fileData.fileKey;
    } else {
      console.warn('Invalid file data format');
      return null;
    }
    
    // If it's already a full URL, return it
    if (isFullUrl(fileKey)) {
      return fileKey;
    }
    
    // Generate secure URL
    return getDocumentUrl(fileKey, documentType);
    
  } catch (error) {
    console.error('Error getting secure file URL:', error);
    return null;
  }
};

/**
 * Validate and sanitize portfolio images array
 * @param {any} portfolioImages - Portfolio images data
 * @returns {Array} - Sanitized array of image URLs
 */
export const sanitizePortfolioImages = (portfolioImages) => {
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
    
    // Sanitize each image
    return images
      .map(image => getSecureFileUrl(image, 'portfolio_images'))
      .filter(url => url !== null);
      
  } catch (error) {
    console.error('Error sanitizing portfolio images:', error);
    return [];
  }
};

/**
 * Validate and sanitize additional documents array
 * @param {any} additionalDocuments - Additional documents data
 * @returns {Array} - Sanitized array of document URLs
 */
export const sanitizeAdditionalDocuments = (additionalDocuments) => {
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
    
    // Sanitize each document
    return documents
      .map(doc => getSecureFileUrl(doc, 'additional_documents'))
      .filter(url => url !== null);
      
  } catch (error) {
    console.error('Error sanitizing additional documents:', error);
    return [];
  }
};
