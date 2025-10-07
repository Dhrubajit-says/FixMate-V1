/**
 * Frontend Smart Caching Utilities
 * 
 * This module provides utilities to work with the smart caching system
 * that caches files for performance while ensuring users see updates.
 */

/**
 * Generate a cache-busting URL with timestamp and random parameter
 * Only use this for files that need immediate refresh (e.g., after upload)
 * @param {string} baseUrl - The base URL to add cache-busting to
 * @returns {string} - URL with cache-busting parameters
 */
export const generateCacheBustedUrl = (baseUrl) => {
  if (!baseUrl) return baseUrl;
  
  const separator = baseUrl.includes('?') ? '&' : '?';
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substr(2, 9);
  
  return `${baseUrl}${separator}cb=${timestamp}&v=${randomId}`;
};

/**
 * Check if a URL should use cache busting
 * Smart caching handles most cases automatically, but this can force refresh
 * @param {string} url - The URL to check
 * @param {boolean} forceRefresh - Whether to force refresh
 * @returns {string} - URL with or without cache busting
 */
export const getSmartCachedUrl = (url, forceRefresh = false) => {
  if (!url) return url;
  
  // If force refresh is requested, add cache busting
  if (forceRefresh) {
    return generateCacheBustedUrl(url);
  }
  
  // Otherwise, return the URL as-is (smart caching will handle it)
  return url;
};

/**
 * Extract cache-busting parameters from a URL
 * @param {string} url - The URL to extract parameters from
 * @returns {object} - Object containing cache-busting parameters
 */
export const extractCacheBuster = (url) => {
  try {
    const urlObj = new URL(url, window.location.origin);
    return {
      cb: urlObj.searchParams.get('cb'),
      v: urlObj.searchParams.get('v'),
      hasCacheBuster: urlObj.searchParams.has('cb') || urlObj.searchParams.has('v')
    };
  } catch (error) {
    console.warn('Error parsing URL for cache buster:', error);
    return { cb: null, v: null, hasCacheBuster: false };
  }
};

/**
 * Force refresh an image or document by adding cache-busting parameters
 * @param {string} url - The URL to refresh
 * @returns {string} - New URL with cache-busting parameters
 */
export const forceRefreshUrl = (url) => {
  if (!url) return url;
  
  // Remove existing cache-busting parameters
  const cleanUrl = url.split('?')[0];
  const existingParams = url.includes('?') ? url.split('?')[1] : '';
  
  // Parse existing parameters (excluding cache-busting ones)
  const params = new URLSearchParams(existingParams);
  params.delete('cb');
  params.delete('v');
  
  // Add new cache-busting parameters
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substr(2, 9);
  params.set('cb', timestamp);
  params.set('v', randomId);
  
  return `${cleanUrl}?${params.toString()}`;
};

/**
 * Create a cache-busting image element
 * @param {string} src - Image source URL
 * @param {object} options - Additional options for the image
 * @returns {HTMLImageElement} - Image element with cache-busting
 */
export const createCacheBustedImage = (src, options = {}) => {
  const img = new Image();
  img.src = generateCacheBustedUrl(src);
  
  // Apply additional options
  Object.keys(options).forEach(key => {
    if (key !== 'src') {
      img[key] = options[key];
    }
  });
  
  return img;
};

/**
 * Preload an image with cache-busting
 * @param {string} src - Image source URL
 * @returns {Promise<HTMLImageElement>} - Promise that resolves when image is loaded
 */
export const preloadCacheBustedImage = (src) => {
  return new Promise((resolve, reject) => {
    const img = createCacheBustedImage(src);
    
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
  });
};

/**
 * Update image source with cache-busting
 * @param {HTMLImageElement} imgElement - The image element to update
 * @param {string} newSrc - New source URL
 */
export const updateImageWithCacheBusting = (imgElement, newSrc) => {
  if (imgElement && newSrc) {
    imgElement.src = generateCacheBustedUrl(newSrc);
  }
};

/**
 * Create a cache-busting fetch request
 * @param {string} url - URL to fetch
 * @param {object} options - Fetch options
 * @returns {Promise<Response>} - Fetch promise with cache-busting
 */
export const fetchWithCacheBusting = (url, options = {}) => {
  const cacheBustedUrl = generateCacheBustedUrl(url);
  
  // Add cache-busting headers
  const headers = {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    ...options.headers
  };
  
  return fetch(cacheBustedUrl, {
    ...options,
    headers
  });
};

/**
 * Utility to handle file upload with cache-busting
 * @param {File} file - File to upload
 * @param {string} uploadUrl - Upload endpoint URL
 * @param {object} options - Upload options
 * @returns {Promise<Response>} - Upload promise
 */
export const uploadFileWithCacheBusting = (file, uploadUrl, options = {}) => {
  const formData = new FormData();
  formData.append('file', file);
  
  // Add cache-busting parameter to form data
  formData.append('cacheBuster', Date.now().toString());
  formData.append('version', Math.random().toString(36).substr(2, 9));
  
  return fetch(uploadUrl, {
    method: 'POST',
    body: formData,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      ...options.headers
    },
    ...options
  });
};

/**
 * React hook for cache-busting file URLs
 * @param {string} url - File URL
 * @returns {string} - Cache-busted URL
 */
export const useCacheBustedUrl = (url) => {
  const [cacheBustedUrl, setCacheBustedUrl] = React.useState(url);
  
  React.useEffect(() => {
    if (url) {
      setCacheBustedUrl(generateCacheBustedUrl(url));
    }
  }, [url]);
  
  return cacheBustedUrl;
};

export default {
  generateCacheBustedUrl,
  extractCacheBuster,
  forceRefreshUrl,
  createCacheBustedImage,
  preloadCacheBustedImage,
  updateImageWithCacheBusting,
  fetchWithCacheBusting,
  uploadFileWithCacheBusting,
  useCacheBustedUrl
};
